import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getPapers } from '@/app/api/papers/route';
import { GET as getFeaturedPapers } from '@/app/api/papers/featured/route';
import { GET as getPaperMetrics } from '@/app/api/papers/metrics/route';
import { PAPERS_ORIGIN } from '@/lib/papers';

describe('GET /api/papers', () => {
  it('returns the full RummerLab catalogue with detailUrl for each paper', async () => {
    const res = await getPapers();
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.total).toBeGreaterThan(0);
    expect(body.papers).toHaveLength(body.total);

    const paper = body.papers[0];
    expect(paper).toEqual(
      expect.objectContaining({
        filename: expect.stringMatching(/\.pdf$/i),
        name: expect.any(String),
        url: expect.stringContaining(`${PAPERS_ORIGIN}/papers/`),
        detailUrl: expect.stringContaining(`${PAPERS_ORIGIN}/publications/`),
      }),
    );
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=86400');
  });
});

describe('GET /api/papers/featured', () => {
  it('respects limit and includes detailUrl on featured papers', async () => {
    const res = await getFeaturedPapers(
      new NextRequest('https://rummerlab.com/api/papers/featured?limit=3'),
    );
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.limit).toBe(3);
    expect(body.total).toBeGreaterThanOrEqual(body.papers.length);
    expect(body.papers.length).toBeLessThanOrEqual(3);
    for (const paper of body.papers) {
      expect(paper.detailUrl).toContain('/publications/');
      expect(paper.url).toContain('/papers/');
    }
  });

  it('falls back to the default featured limit for non-numeric limit values', async () => {
    const res = await getFeaturedPapers(
      new NextRequest('https://rummerlab.com/api/papers/featured?limit=not-a-number'),
    );
    const body = await res.json();
    expect(body.limit).toBeGreaterThan(0);
    expect(body.papers.length).toBeLessThanOrEqual(body.limit);
  });
});

describe('GET /api/papers/metrics', () => {
  it('rejects missing doi', async () => {
    const res = await getPaperMetrics(
      new NextRequest('https://rummerlab.com/api/papers/metrics'),
    );
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({ message: 'Missing doi' });
  });
});
