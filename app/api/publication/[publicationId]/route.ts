import { NextResponse } from 'next/server';
import { scholarCacheHeaders } from '@/lib/api-cache';
import { DEFAULT_SCHOLAR_ID, getPublicationsPage } from '@/lib/scholarly';

export async function GET(request: Request, props: { params: Promise<{ publicationId: string }> }) {
  const params = await props.params;
  try {
    const publicationId = decodeURIComponent(params.publicationId);

    // Legacy route keyed by Jodie’s Scholar ID (not a publication DOI).
    const allowedPublications = [DEFAULT_SCHOLAR_ID];

    if (!publicationId || !allowedPublications.includes(publicationId)) {
      return NextResponse.json({ message: "Invalid publication ID" }, {
        status: 400,
        headers: scholarCacheHeaders(false),
      });
    }

    const page = await getPublicationsPage({ scholarId: DEFAULT_SCHOLAR_ID, limit: 50, offset: 0 });
    return NextResponse.json(page, {
      headers: scholarCacheHeaders(page.publications.length > 0),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Error fetching data" },
      { headers: scholarCacheHeaders(false) },
    );
  }
}