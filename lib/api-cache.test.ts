import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { API_CACHE_CONTROL, scholarCacheHeaders, setsOwnCacheControl } from '@/lib/api-cache';
import { proxy } from '@/proxy';

describe('API cache headers', () => {
  it('leaves Cache-Control to the routes that read the Scholar service', () => {
    for (const path of [
      '/api/avatar',
      '/api/scholar/abc',
      '/api/scholar/abc/collaborators',
      '/api/scholar/abc/publications',
      '/api/publication/abc',
      '/api/papers/metrics',
      '/api/scholar/abc/altmetric/10.1000/xyz',
      '/api/scholar/abc/google-citations/10.1000/xyz',
    ]) {
      expect(setsOwnCacheControl(path)).toBe(true);
      const res = proxy(new NextRequest(`https://rummerlab.com${path}`));
      expect(res.headers.get('Cache-Control')).toBeNull();
      expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    }
  });

  it('keeps the daily cache on other API routes', () => {
    for (const path of ['/api/papers', '/api/papers/featured', '/api/media', '/api/scholar/abc/news']) {
      const res = proxy(new NextRequest(`https://rummerlab.com${path}`));
      expect(res.headers.get('Cache-Control')).toBe(API_CACHE_CONTROL);
    }
  });

  it('only keeps real data for a day', () => {
    expect(scholarCacheHeaders(true)['Cache-Control']).toBe(API_CACHE_CONTROL);
    expect(scholarCacheHeaders(false)['Cache-Control']).toBe('public, max-age=300');
  });
});
