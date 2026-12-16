import { getMediaPage } from "@/data/media";
import type { MediaItem } from "@/types/media";

/** Default Scholar ID for Dr. Jodie Rummer (used for API shape compatibility). */
export const DEFAULT_SCHOLAR_ID = "ynWS968AAAAJ";

/** Collaborator used in embed docs / static fallbacks (Brock Bergseth). */
export const BROCK_BERGESETH_SCHOLAR_ID = "g9B1IoQAAAAJ";

/**
 * Scholar IDs the website always accepts even if GET /scholars is incomplete.
 * Keep in sync with embed collaborator examples (`app/collaborators/embed`).
 */
export const KNOWN_SCHOLAR_IDS = [
  DEFAULT_SCHOLAR_ID,
  BROCK_BERGESETH_SCHOLAR_ID,
] as const;

export type ScholarNewsPage = {
  id: string;
  total: number;
  limit: number;
  offset: number;
  media: MediaItem[];
};

/**
 * Local curated media page (replaces retired Scholar `/news` API).
 */
export const fetchNewsPage = (params: {
  scholarId?: string;
  limit?: number;
  offset?: number;
}): ScholarNewsPage => {
  const { scholarId = DEFAULT_SCHOLAR_ID, limit = 100, offset = 0 } = params;
  const page = getMediaPage({ limit, offset });

  return {
    id: scholarId,
    total: page.total,
    limit: page.limit,
    offset: page.offset,
    media: page.media,
  };
};
