import { describe, expect, it } from 'vitest';
import {
  getFeaturedMedia,
  getMediaPage,
  getSortedMediaItems,
} from '@/data/media';
import {
  getMediaSites,
  isMediaSite,
  isMediaVisibleOnSite,
  type MediaItem,
} from '@/types/media';

const baseItem = (overrides: Partial<MediaItem> = {}): MediaItem => ({
  type: 'article',
  source: 'Test',
  title: 'Test title',
  description: 'Test description',
  date: '2026-01-01',
  sourceType: 'Other',
  ...overrides,
});

describe('media site visibility', () => {
  it('defaults omitted sites to rummerlab only', () => {
    const item = baseItem();
    expect(getMediaSites(item)).toEqual(['rummerlab']);
    expect(isMediaVisibleOnSite(item, 'rummerlab')).toBe(true);
    expect(isMediaVisibleOnSite(item, 'jodierummer')).toBe(false);
    expect(isMediaVisibleOnSite(item, 'physioshark')).toBe(false);
  });

  it('honours explicit multi-site tags', () => {
    const item = baseItem({
      sites: ['rummerlab', 'jodierummer', 'physioshark'],
    });
    expect(isMediaVisibleOnSite(item, 'jodierummer')).toBe(true);
    expect(isMediaVisibleOnSite(item, 'physioshark')).toBe(true);
  });

  it('validates site query values', () => {
    expect(isMediaSite('jodierummer')).toBe(true);
    expect(isMediaSite('news')).toBe(false);
  });
});

describe('media catalogue helpers', () => {
  it('returns the full catalogue when no site filter is set', () => {
    const all = getSortedMediaItems();
    expect(all.length).toBeGreaterThan(0);
    expect(getMediaPage({ limit: 10 }).site).toBe('all');
  });

  it('filters jodierummer and physioshark to opted-in items only', () => {
    const all = getSortedMediaItems();
    const jodie = getSortedMediaItems('jodierummer');
    const physio = getSortedMediaItems('physioshark');

    expect(jodie.length).toBeGreaterThan(0);
    expect(jodie.length).toBeLessThan(all.length);
    expect(physio.length).toBeGreaterThan(0);
    expect(physio.length).toBeLessThan(all.length);

    for (const item of jodie) {
      expect(getMediaSites(item)).toContain('jodierummer');
    }
    for (const item of physio) {
      expect(getMediaSites(item)).toContain('physioshark');
    }
  });

  it('paginates featured media for a sister site', () => {
    const featured = getFeaturedMedia(2, 'jodierummer');
    expect(featured.length).toBeLessThanOrEqual(2);
    const page = getMediaPage({ site: 'jodierummer', limit: 1, offset: 0 });
    expect(page.site).toBe('jodierummer');
    expect(page.media).toHaveLength(1);
    expect(page.total).toBe(getSortedMediaItems('jodierummer').length);
  });
});
