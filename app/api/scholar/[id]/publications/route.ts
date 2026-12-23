import { NextRequest, NextResponse } from "next/server";
import { scholarCacheHeaders } from '@/lib/api-cache';
import { getAllowedScholarIds, getPublicationsPage, isAllowedScholarId } from "@/lib/scholarly";

export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;

  try {
    const id = decodeURIComponent(params.id);
    const allowedIds = await getAllowedScholarIds();

    if (!isAllowedScholarId(id, allowedIds)) {
      return NextResponse.json({ message: "Invalid scholar id" }, {
        status: 400,
        headers: scholarCacheHeaders(false),
      });
    }

    const limitParam = req.nextUrl.searchParams.get("limit");
    const offsetParam = req.nextUrl.searchParams.get("offset");
    const limit = limitParam ? Number(limitParam) : 50;
    const offset = offsetParam ? Number(offsetParam) : 0;

    const page = await getPublicationsPage({
      scholarId: id,
      limit: Number.isFinite(limit) ? limit : 50,
      offset: Number.isFinite(offset) ? offset : 0,
    });

    return NextResponse.json(page, {
      headers: scholarCacheHeaders(page.publications.length > 0),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Error fetching data" },
      { status: 500, headers: scholarCacheHeaders(false) },
    );
  }
}

