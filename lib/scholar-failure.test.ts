import { EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { requestMock, retryMock } = vi.hoisted(() => ({
  requestMock: vi.fn(),
  retryMock: vi.fn(),
}));

vi.mock('node:https', () => ({ request: requestMock }));
vi.mock('next/cache', () => ({
  unstable_cache: (load: () => unknown, keys: string[]) =>
    keys[0] === 'scholar-retry' ? retryMock : load,
}));

import {
  DEFAULT_SCHOLAR_ID,
  fetchCoAuthors,
  fetchScholarProfile,
  getCoAuthors,
  GSCHOLAR_DEADLINE_MS,
  keepLastPage,
} from '@/lib/scholarly';
import { getScholarProfileMetrics } from '@/lib/scholar-profile';

type Reply = (res: EventEmitter & { statusCode: number }) => void;

const answerWith = (reply: Reply, statusCode = 200) => {
  requestMock.mockImplementation((_options, onResponse) => {
    const req = Object.assign(new EventEmitter(), {
      destroy: vi.fn(),
      end: () => {
        const res = Object.assign(new EventEmitter(), { statusCode });
        onResponse(res);
        reply(res);
      },
    });
    return req;
  });
};

const answerJson = (body: unknown, statusCode = 200) =>
  answerWith((res) => {
    res.emit('data', Buffer.from(JSON.stringify(body)));
    res.emit('end');
  }, statusCode);

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('Scholar requests', () => {
  it('reports a failure instead of an empty list', async () => {
    answerJson({ error: 'down' }, 503);
    await expect(fetchCoAuthors(DEFAULT_SCHOLAR_ID)).rejects.toThrow('503');
    await expect(getCoAuthors(DEFAULT_SCHOLAR_ID)).resolves.toEqual([]);
  });

  it('treats an empty co-author list as a failure', async () => {
    answerJson({ name: 'Jodie', coauthors: [] });
    await expect(fetchCoAuthors(DEFAULT_SCHOLAR_ID)).rejects.toThrow('no co-authors');
  });

  it('gives up on a response that only trickles', async () => {
    vi.useFakeTimers();
    answerWith((res) => {
      setInterval(() => res.emit('data', Buffer.from(' ')), 1000);
    });
    const result = expect(fetchScholarProfile(DEFAULT_SCHOLAR_ID)).rejects.toThrow('too long');
    await vi.advanceTimersByTimeAsync(GSCHOLAR_DEADLINE_MS);
    await result;
  });

  it('fails when the response is cut off', async () => {
    answerWith((res) => res.emit('aborted'));
    await expect(fetchScholarProfile(DEFAULT_SCHOLAR_ID)).rejects.toThrow('aborted');
  });
});

describe('keepLastPage', () => {
  const fail = () => Promise.reject(new Error('down'));

  it('throws while a page is regenerating', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PHASE', 'phase-production-server');
    await expect(keepLastPage(fail, [])).rejects.toThrow('down');
    expect(retryMock).not.toHaveBeenCalled();
  });

  it('uses the fallback and a short retry during a build', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PHASE', 'phase-production-build');
    await expect(keepLastPage(fail, [])).resolves.toEqual([]);
    expect(retryMock).toHaveBeenCalledOnce();
  });

  it('keeps profile metrics from being replaced with zeros', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PHASE', 'phase-production-server');
    answerJson({});
    await expect(getScholarProfileMetrics()).rejects.toThrow('no metrics');
  });
});
