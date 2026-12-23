import { NextRequest, NextResponse } from 'next/server';
import {
  cleanName,
  isAllowedAvatarImageUrl,
  validateScholarId,
} from '@/lib/avatar-utils';
import { scholarCacheHeaders } from '@/lib/api-cache';
import { DEFAULT_SCHOLAR_ID, fetchCoAuthors, fetchScholarProfile } from '@/lib/scholarly';

interface AvatarAPIResponse {
  Image?: string;
  Success?: boolean;
  error?: string;
}

const UPSTREAM_TIMEOUT_MS = 8_000;

async function fetchValidatedImage(url: string): Promise<Response | null> {
  const safeUrl = isAllowedAvatarImageUrl(url);
  if (!safeUrl) return null;

  try {
    const response = await fetch(safeUrl, {
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().startsWith('image/')) {
      return null;
    }
    return response;
  } catch {
    return null;
  }
}

/** Throws when the Scholar service fails. */
async function findCoauthorScholarId(name: string): Promise<string | null> {
  const cleanedSearchName = cleanName(name).toLowerCase();
  if (!cleanedSearchName) return null;

  const coauthors = await fetchCoAuthors(DEFAULT_SCHOLAR_ID);
  const coauthor = coauthors.find(
    (author) => cleanName(author.name).toLowerCase() === cleanedSearchName,
  );
  return coauthor?.scholar_id ?? null;
}

async function tryGetScholarAvatar(
  scholarId: string | null,
  name: string,
): Promise<{ image: Response | null; failed: boolean }> {
  try {
    const finalScholarId = scholarId || (await findCoauthorScholarId(name));
    const validatedScholarId = validateScholarId(finalScholarId);
    if (!validatedScholarId) return { image: null, failed: false };

    const scholar = await fetchScholarProfile(validatedScholarId);
    const avatarUrl =
      scholar.url_picture ?? (scholar as { avatar?: string }).avatar ?? null;
    if (!avatarUrl) return { image: null, failed: false };

    return { image: await fetchValidatedImage(avatarUrl), failed: false };
  } catch (error) {
    console.error('Error fetching scholar avatar:', error);
    return { image: null, failed: true };
  }
}

async function tryGetAvatarApiImage(email: string): Promise<Response | null> {
  const username = process.env.AVATARAPI_USERNAME;
  const password = process.env.AVATARAPI_PASSWORD;
  if (!email || !username || !password) return null;

  try {
    const response = await fetch('https://avatarapi.com/v2/api.aspx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        password,
        email,
        provider: 'Cache,Microsoft,Gravatar',
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) return null;

    const data = (await response.json()) as AvatarAPIResponse;
    if (data.Success && data.Image) {
      return await fetchValidatedImage(data.Image);
    }
    return null;
  } catch (error) {
    console.error('Error fetching AvatarAPI image:', error);
    return null;
  }
}

async function getFallbackImage(email: string, name: string): Promise<Response | null> {
  const avatarApiImage = await tryGetAvatarApiImage(email);
  if (avatarApiImage) return avatarApiImage;

  const cleanedName = cleanName(name) || 'RummerLab';
  const dicebearUrl = `https://api.dicebear.com/7.x/initials/png?seed=${encodeURIComponent(cleanedName)}&backgroundColor=0284c7&textColor=ffffff&size=256`;
  const dicebearResponse = await fetchValidatedImage(dicebearUrl);
  if (dicebearResponse) return dicebearResponse;

  const uiAvatarUrl = `https://ui-avatars.com/api/?format=png&name=${encodeURIComponent(cleanedName)}&background=0284c7&color=ffffff`;
  return await fetchValidatedImage(uiAvatarUrl);
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const email = searchParams.get('email') ?? '';
    const name = searchParams.get('name');
    const scholarId = searchParams.get('scholarId');

    if (!name || !name.trim()) {
      return new NextResponse('Name is required', {
        status: 400,
        headers: scholarCacheHeaders(false),
      });
    }

    const validatedScholarId = validateScholarId(scholarId);
    const scholarAvatar = await tryGetScholarAvatar(validatedScholarId, name);
    const imageResponse = scholarAvatar.image ?? (await getFallbackImage(email, name));
    if (!imageResponse || !imageResponse.body) {
      return new NextResponse('Avatar unavailable', {
        status: 502,
        headers: scholarCacheHeaders(false),
      });
    }

    const headers = new Headers();
    const contentType = imageResponse.headers.get('content-type');
    if (contentType) {
      headers.set('Content-Type', contentType);
    }
    // A stand-in served because the Scholar service failed is only kept briefly.
    headers.set('Cache-Control', scholarCacheHeaders(!scholarAvatar.failed)['Cache-Control']);
    headers.set('X-Content-Type-Options', 'nosniff');

    return new NextResponse(imageResponse.body, {
      status: imageResponse.status,
      headers,
    });
  } catch (error) {
    console.error('Error serving avatar:', error);
    return new NextResponse('Internal Server Error', {
      status: 500,
      headers: scholarCacheHeaders(false),
    });
  }
}
