import { NextResponse } from 'next/server';
import { scholarCacheHeaders } from '@/lib/api-cache';
import {
  getAllowedScholarIds,
  getScholarById,
  isAllowedScholarId,
  isEmptyScholar,
} from '@/lib/scholarly';

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  
  try {
    const id = decodeURIComponent(params.id);
    const allowedIds = await getAllowedScholarIds();

    if (!isAllowedScholarId(id, allowedIds)) {
      return new NextResponse(
        JSON.stringify({ message: "Invalid scholar id" }),
        {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            ...scholarCacheHeaders(false)
          }
        }
      );
    }

    const scholar = await getScholarById(id);

    return new NextResponse(
      JSON.stringify(scholar),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...scholarCacheHeaders(!isEmptyScholar(scholar))
        }
      }
    );
  } catch (error) {
    console.error(error);
    return new NextResponse(
      JSON.stringify({ message: "Error fetching data" }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...scholarCacheHeaders(false)
        }
      }
    );
  }
}
