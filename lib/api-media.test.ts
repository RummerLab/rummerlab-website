import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as getMedia } from '@/app/api/media/route';
import { getSortedMediaItems } from '@/data/media';

describe('GET /api/media', () => {
  it('returns the full catalogue when site is omitted', async () => {
    const res = await getMedia(new NextRequest('https://rummerlab.com/api/media'));
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.site).toBe('all');
    expect(body.total).toBe(getSortedMediaItems().length);
    expect(body.media).toHaveLength(Math.min(100, body.total));
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=86400');
  });

  it('filters by site=jodierummer', async () => {
    const res = await getMedia(
      new NextRequest('https://rummerlab.com/api/media?site=jodierummer&limit=50'),
    );
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.site).toBe('jodierummer');
    expect(body.total).toBe(getSortedMediaItems('jodierummer').length);
    expect(body.media.length).toBeGreaterThan(0);
    for (const item of body.media) {
      expect(item.sites).toContain('jodierummer');
    }
  });

  it('rejects unknown site values', async () => {
    const res = await getMedia(
      new NextRequest('https://rummerlab.com/api/media?site=twitter'),
    );
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual(
      expect.objectContaining({ message: 'Invalid site' }),
    );
  });
});
