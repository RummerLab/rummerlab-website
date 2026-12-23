import { NextResponse } from 'next/server';
import { scholarCacheHeaders } from '@/lib/api-cache';
import { getAllowedScholarIds, isAllowedScholarId } from '@/lib/scholarly';

const CACHE_SECONDS = 86400; // 1 day

export const revalidate = 86400; // 1 day (must be literal for segment config)

export async function GET(
  _request: Request,
  props: { params: Promise<{ id: string; doi: string[] }> }
) {
  const params = await props.params;

  try {
    const id = decodeURIComponent(params.id);
    const doi = params.doi?.length ? params.doi.map(decodeURIComponent).join('/') : '';

    const allowedIds = await getAllowedScholarIds();
    if (!isAllowedScholarId(id, allowedIds)) {
      return NextResponse.json(
        { message: 'Invalid scholar id' },
        { status: 400, headers: scholarCacheHeaders(false) },
      );
    }
    if (!doi) {
      return NextResponse.json(
        { message: 'Missing doi' },
        { status: 400, headers: scholarCacheHeaders(false) },
      );
    }

    const url = `https://api.rummerlab.com/google-citations/${encodeURIComponent(doi)}`;
    const response = await fetch(url, {
      next: { revalidate: CACHE_SECONDS },
    });

    if (!response.ok) {
      return NextResponse.json(
        { message: 'Upstream request failed', status: response.status },
        { status: response.status, headers: scholarCacheHeaders(false) }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { headers: scholarCacheHeaders(true) });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: 'Error fetching data' },
      { status: 500, headers: scholarCacheHeaders(false) },
    );
  }
}
