import {
  type MediaItem,
  type MediaSite,
  isMediaVisibleOnSite,
} from '@/types/media';
import mediaData from './media.json';

export type { MediaItem, MediaSite, MediaSource } from '@/types/media';
export {
  MEDIA_SITES,
  getMediaSites,
  getMediaSources,
  isMediaSite,
  isMediaVisibleOnSite,
} from '@/types/media';

const mediaItems = mediaData as MediaItem[];

const sortMediaByDateDesc = (items: MediaItem[]): MediaItem[] => {
  return items.toSorted(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
};

/** Full catalogue when `site` is omitted; otherwise only items opted into that site. */
export const getSortedMediaItems = (site?: MediaSite): MediaItem[] => {
  const items = site
    ? mediaItems.filter((item) => isMediaVisibleOnSite(item, site))
    : mediaItems;
  return sortMediaByDateDesc(items);
};

export const getMediaByType = (type: MediaItem['type'], site?: MediaSite) => {
  return getSortedMediaItems(site).filter((item) => item.type === type);
};

export const getFeaturedMedia = (count: number = 3, site?: MediaSite) => {
  return getSortedMediaItems(site).slice(0, count);
};

export type MediaPage = {
  total: number;
  limit: number;
  offset: number;
  site: MediaSite | 'all';
  media: MediaItem[];
};

export const getMediaPage = (params: {
  limit?: number;
  offset?: number;
  site?: MediaSite;
}): MediaPage => {
  const limit = Math.max(0, params.limit ?? 100);
  const offset = Math.max(0, params.offset ?? 0);
  const sorted = getSortedMediaItems(params.site);

  return {
    total: sorted.length,
    limit,
    offset,
    site: params.site ?? 'all',
    media: sorted.slice(offset, offset + limit),
  };
};
