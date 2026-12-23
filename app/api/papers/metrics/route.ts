import { NextRequest, NextResponse } from 'next/server';
import { scholarCacheHeaders } from '@/lib/api-cache';
import { getPaperMetricsResult } from '@/lib/paper-metrics';

export const revalidate = 86400;

export async function GET(request: NextRequest) {
  const doiParam = request.nextUrl.searchParams.get('doi');
  const doi = doiParam?.trim() ?? '';

  if (!doi) {
    return NextResponse.json(
      { message: 'Missing doi' },
      { status: 400, headers: scholarCacheHeaders(false) },
    );
  }

  const { metrics, failed } = await getPaperMetricsResult(doi);

  return NextResponse.json(metrics, { headers: scholarCacheHeaders(!failed) });
}
