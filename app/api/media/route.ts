import { NextRequest, NextResponse } from 'next/server';
import { getMediaPage, isMediaSite } from '@/data/media';

export const revalidate = 86400;

const CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=86400',
};

/**
 * Canonical media catalogue for RummerLab and sister sites.
 * - Omit `site` for the full catalogue (same as rummerlab.com/media).
 * - `?site=jodierummer` / `?site=physioshark` / `?site=rummerlab` for per-site subsets.
 */
export async function GET(req: NextRequest) {
  const siteParam = req.nextUrl.searchParams.get('site');
  if (siteParam && !isMediaSite(siteParam)) {
    return NextResponse.json(
      {
        message: 'Invalid site',
        allowed: ['rummerlab', 'jodierummer', 'physioshark'],
      },
      { status: 400 },
    );
  }

  const limitParam = req.nextUrl.searchParams.get('limit');
  const offsetParam = req.nextUrl.searchParams.get('offset');
  const limit = limitParam ? Number(limitParam) : 100;
  const offset = offsetParam ? Number(offsetParam) : 0;

  const page = getMediaPage({
    site: siteParam && isMediaSite(siteParam) ? siteParam : undefined,
    limit: Number.isFinite(limit) ? limit : 100,
    offset: Number.isFinite(offset) ? offset : 0,
  });

  return NextResponse.json(page, { headers: CACHE_HEADERS });
}
