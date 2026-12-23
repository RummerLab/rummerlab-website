import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';

describe('proxy', () => {
  it('allows trusted origins on /images/* and returns ETag and Cache-Control headers', () => {
    const req = new NextRequest('https://rummerlab.com/images/test.png', {
      method: 'GET',
      headers: {
        Origin: 'https://physioshark.org',
        Referer: 'https://physioshark.org/team',
      },
    });
    const res = proxy(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('ETag')).toMatch(/^W\/".+"$/);
    expect(res.headers.get('Cache-Control')).toContain('max-age=31536000');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://physioshark.org');
  });

  it('blocks hotlinked /images/* and /_next/image requests from disallowed origins with 403', () => {
    const imgReq = new NextRequest('https://rummerlab.com/images/test.png', {
      method: 'GET',
      headers: { Referer: 'https://untrusted.example/page' },
    });
    expect(proxy(imgReq).status).toBe(403);

    const optReq = new NextRequest('https://rummerlab.com/_next/image?url=%2Fimages%2Ftest.png&w=640&q=75', {
      method: 'GET',
      headers: { Referer: 'https://untrusted.example/page' },
    });
    expect(proxy(optReq).status).toBe(403);
  });

  it('marks refused images as uncacheable, so a CDN cannot serve the refusal to visitors', () => {
    for (const path of ['/images/test.png', '/_next/image?url=%2Fimages%2Ftest.png&w=640&q=75']) {
      const res = proxy(
        new NextRequest(`https://rummerlab.com${path}`, {
          headers: { Referer: 'https://untrusted.example/page' },
        }),
      );
      expect(res.status).toBe(403);
      expect(res.headers.get('Cache-Control')).toBe('private, no-store');
    }
  });

  it('lets a preview deployment load its own images, but not another site its images', () => {
    const previewUrl =
      'https://rummerlab-git-branch.vercel.app/_next/image?url=%2Fimages%2Ftest.png&w=640&q=75';
    const requestFrom = (referer: string) =>
      new NextRequest(previewUrl, {
        headers: { Host: 'rummerlab-git-branch.vercel.app', Referer: referer },
      });

    expect(proxy(requestFrom('https://rummerlab-git-branch.vercel.app/gallery')).status).toBe(200);
    expect(proxy(requestFrom('https://other-project.vercel.app/')).status).toBe(403);
  });

  it('returns 304 when If-None-Match matches weak ETag on /images/*', () => {
    const firstRes = proxy(new NextRequest('https://rummerlab.com/images/logo.png'));
    const etag = firstRes.headers.get('ETag');
    expect(etag).toBeTruthy();

    const conditionalReq = new NextRequest('https://rummerlab.com/images/logo.png', {
      headers: { 'If-None-Match': etag ?? '' },
    });
    const conditionalRes = proxy(conditionalReq);
    expect(conditionalRes.status).toBe(304);
  });

  it('preserves optimizer headers on valid /_next/image requests', () => {
    const req = new NextRequest(
      'https://rummerlab.com/_next/image?url=%2Fimages%2Flogo.png&w=640&q=75',
      {
        headers: { Origin: 'https://jodierummer.com' },
      },
    );
    const res = proxy(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://jodierummer.com');
    expect(res.headers.get('Cache-Control')).toBeNull();
  });

  it('sets permissive CORS headers on public read-only /api/papers endpoints', () => {
    const preflight = proxy(
      new NextRequest('https://rummerlab.com/api/papers', { method: 'OPTIONS' }),
    );
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('Access-Control-Allow-Origin')).toBe('*');

    const getRes = proxy(new NextRequest('https://rummerlab.com/api/papers'));
    expect(getRes.status).toBe(200);
    expect(getRes.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(getRes.headers.get('Cache-Control')).toBe(
      'public, max-age=86400, stale-while-revalidate=3600',
    );
  });
});
