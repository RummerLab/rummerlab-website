import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';

describe('proxy', () => {
  it('allows trusted origins on /images/* and returns an ETag', () => {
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
    // The proxy cannot tell whether the file exists, so it must not ask for it to be stored.
    expect(res.headers.get('Cache-Control')).toBeNull();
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

  describe('image ETags', () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    const url = `https://rummerlab.com/images/podcast/${'long-folder-name/'.repeat(5)}${'long-file-name-'.repeat(8)}.jpg`;
    const getEtag = (address = url) => proxy(new NextRequest(address)).headers.get('ETag') ?? '';
    const getStatus = (ifNoneMatch: string) =>
      proxy(new NextRequest(url, { headers: { 'If-None-Match': ifNoneMatch } })).status;

    it('stays short however long the path is, and differs between images', () => {
      expect(getEtag()).toMatch(/^W\/"[\w-]{27}"$/);
      expect(getEtag()).toBe(getEtag());
      expect(getEtag()).not.toBe(getEtag(`${url}?v=2`));
    });

    it('changes with each Vercel deployment', () => {
      vi.stubEnv('VERCEL_DEPLOYMENT_ID', 'dpl_first');
      const first = getEtag();
      vi.stubEnv('VERCEL_DEPLOYMENT_ID', 'dpl_second');
      expect(getEtag()).not.toBe(first);
      expect(getStatus(first)).toBe(200);
    });

    it('answers 304 for a matching tag in a list, with or without W/', () => {
      const etag = getEtag();
      expect(getStatus(`"other", ${etag}`)).toBe(304);
      expect(getStatus(etag.slice(2))).toBe(304);
    });

    it('does not answer 304 for a different tag, a partial one or *', () => {
      const etag = getEtag();
      expect(getStatus('W/"other"')).toBe(200);
      expect(getStatus(`W/"x${etag.slice(3)}`)).toBe(200);
      expect(getStatus(`${etag.slice(0, -1)}x"`)).toBe(200);
      expect(getStatus('*')).toBe(200);
    });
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

  describe('old /_next/image addresses in production', () => {
    beforeEach(() => {
      vi.stubEnv('NODE_ENV', 'production');
    });

    afterEach(() => {
      vi.unstubAllEnvs();
    });

    const getLocation = (url: string, w = '640') => {
      const query = new URLSearchParams({ url, w, q: '85' });
      return proxy(new NextRequest(`https://rummerlab.com/_next/image?${query}`)).headers.get('Location');
    };

    it('redirects to the copy made by the build', () => {
      expect(getLocation('/images/gallery/shark.jpg')).toBe(
        'https://rummerlab.com/images/sized/640/images/gallery/shark.jpg.webp',
      );
    });

    it('never redirects to another site, an unknown width or a file without copies', () => {
      expect(getLocation('https://evil.example/images/a.png')).toBeNull();
      expect(getLocation('//evil.example/images/a.png')).toBeNull();
      expect(getLocation('/images/gallery/shark.jpg', '641')).toBeNull();
      expect(getLocation('/images/icon.svg')).toBeNull();
    });

    it.each([
      '/images/../photo.jpg',
      '/images/%2e%2e/photo.jpg',
      '/images/%252e%252e/photo.jpg',
      '/images/folder%2fphoto.jpg',
      '/images/folder%5cphoto.jpg',
      '/images/folder\\photo.jpg',
      '/images//photo.jpg',
      '/images/photo.jpg?other=.png',
      '/images/photo.jpg#other.png',
      '/images/%0aphoto.jpg',
      '/images/%ZZphoto.jpg',
    ])('does not redirect an ambiguous or traversing path: %s', (src) => {
      expect(getLocation(src)).toBeNull();
    });

    it('preserves encoded file names and supports media kit images', () => {
      expect(getLocation('/media-kit/shark%20photo.png')).toBe(
        'https://rummerlab.com/images/sized/640/media-kit/shark%20photo.png.webp',
      );
    });

    it('redirects preview deployments to their own origin without a query string', () => {
      const query = new URLSearchParams({ url: '/images/gallery/shark.jpg', w: '640', q: '85' });
      const res = proxy(new NextRequest('https://preview.example/_next/image?' + query.toString()));
      expect(res.status).toBe(307);
      expect(res.headers.get('Location')).toBe(
        'https://preview.example/images/sized/640/images/gallery/shark.jpg.webp',
      );
    });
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
