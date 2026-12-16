import { NextResponse } from 'next/server';
import { DEFAULT_SCHOLAR_ID, getPublicationsPage } from '@/lib/scholarly';

export async function GET(request: Request, props: { params: Promise<{ publicationId: string }> }) {
  const params = await props.params;
  try {
    const publicationId = decodeURIComponent(params.publicationId);

    // Legacy route keyed by Jodie’s Scholar ID (not a publication DOI).
    const allowedPublications = [DEFAULT_SCHOLAR_ID];

    if (!publicationId || !allowedPublications.includes(publicationId)) {
      return NextResponse.json({ message: "Invalid publication ID" }, { status: 400 });
    }

    const page = await getPublicationsPage({ scholarId: DEFAULT_SCHOLAR_ID, limit: 50, offset: 0 });
    return NextResponse.json(page);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Error fetching data" });
  }
}