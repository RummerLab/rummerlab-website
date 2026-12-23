import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { retryMock, storeMock } = vi.hoisted(() => ({ retryMock: vi.fn(), storeMock: vi.fn() }));

vi.mock('next/cache', () => ({
  unstable_cache: (load: () => Promise<unknown>, keys: string[]) =>
    keys[0] === 'paper-metrics-retry'
      ? retryMock
      : async () => {
          const value = await load();
          storeMock(keys[1], value); // Only reached when the lookup did not throw.
          return value;
        },
}));

import { getPaperMetrics, getPaperMetricsResult } from '@/lib/paper-metrics';

const json = (body: unknown, status = 200) => Response.json(body, { status });

/** Crossref always answers; the lab API answers as given. */
const stubLabApi = (reply: () => Response) =>
  vi.stubGlobal('fetch', async (url: string) =>
    url.includes('crossref')
      ? json({ message: { 'is-referenced-by-count': 7 } })
      : reply(),
  );

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe('paper metrics', () => {
  it('does not store a failed lookup, and keeps the counts that did arrive', async () => {
    stubLabApi(() => json({}, 503));
    await expect(getPaperMetricsResult('10.1/a')).resolves.toEqual({
      metrics: { doi: '10.1/a', crossref: 7, altmetric: 0, gscholar: 0 },
      failed: true,
    });
    expect(storeMock.mock.calls).toEqual([['crossref', 7]]);
    await getPaperMetrics('10.1/a');
    expect(retryMock).toHaveBeenCalledOnce();
  });

  it.each([
    ['a 404', () => json({}, 404)],
    ['an unknown paper', () => json({ last_fetched_result: 'not_found' }, 401)],
    ['an author off the allowlist', () => json({ last_fetched_result: 'author_not_allowed' }, 401)],
  ])('stores %s as having no record', async (_label, reply) => {
    stubLabApi(reply);
    await expect(getPaperMetricsResult('10.1/a')).resolves.toMatchObject({ failed: false });
    expect(storeMock).toHaveBeenCalledTimes(3);
    expect(storeMock).toHaveBeenCalledWith('altmetric', 0);
    expect(retryMock).not.toHaveBeenCalled();
  });

  it('treats an unexplained 401 as a failure', async () => {
    stubLabApi(() => json({ error: 'Unauthorized' }, 401));
    await expect(getPaperMetricsResult('10.1/a')).resolves.toMatchObject({ failed: true });
  });
});
