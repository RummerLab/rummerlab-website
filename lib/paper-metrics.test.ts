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

import paperMetadata from '@/data/papers.json';
import { crossrefBatchUrls, getPaperMetrics, getPaperMetricsResult } from '@/lib/paper-metrics';

const catalogueDois = Object.values(paperMetadata as Record<string, { doi?: string }>)
  .map((paper) => paper.doi ?? '')
  .filter(Boolean);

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

describe('Crossref batches', () => {
  const [first, second] = catalogueDois as [string, string];
  const items = [{ DOI: first.toUpperCase(), 'is-referenced-by-count': 12 }];

  const stubCrossref = (...replies: (() => Response)[]) => {
    const urls: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => {
      if (!url.includes('crossref')) return json({}, 404);
      urls.push(url);
      return replies[Math.min(urls.length, replies.length) - 1]!();
    });
    return urls;
  };

  it('asks for the whole catalogue once, matching DOIs in any case', async () => {
    const urls = stubCrossref(() => json({ message: { items } }));
    const [found, missing] = await Promise.all([
      getPaperMetricsResult(first),
      getPaperMetricsResult(second),
    ]);
    expect(found).toMatchObject({ metrics: { crossref: 12 }, failed: false });
    expect(missing).toMatchObject({ metrics: { crossref: 0 }, failed: false });
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain('/works?filter=doi:');
  });

  it('does not store a batch that failed', async () => {
    stubCrossref(() => json({}, 503));
    await expect(getPaperMetricsResult(first)).resolves.toMatchObject({ failed: true });
    expect(storeMock).not.toHaveBeenCalledWith(expect.stringContaining(','), expect.anything());
  });

  it('retries when told there are too many requests', async () => {
    vi.useFakeTimers();
    const urls = stubCrossref(
      () => json({}, 429),
      () => json({ message: { items } }),
    );
    const result = getPaperMetricsResult(first);
    await vi.advanceTimersByTimeAsync(10_000);
    await expect(result).resolves.toMatchObject({ metrics: { crossref: 12 }, failed: false });
    expect(urls).toHaveLength(2);
    vi.useRealTimers();
  });

  it('splits long lists to keep each URL within the limit', () => {
    const urls = crossrefBatchUrls(['10.1000/a', '10.1000/b', '10.1000/c'], 120);
    expect(urls.length).toBeGreaterThan(1);
    expect(urls.every((url) => url.length <= 120)).toBe(true);
    expect(urls.join().match(/doi:/g)).toHaveLength(3);
  });
});
