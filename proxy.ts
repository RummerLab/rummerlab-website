import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import imageSizes from './data/image-sizes.json';
import { API_CACHE_CONTROL, setsOwnCacheControl } from './lib/api-cache';
import imageLoader from './lib/image-loader';

const ALLOWED_ORIGINS = [
  'https://rummerlab.com',
  'https://jodierummer.com',
  'https://physioshark.org',
  'http://localhost:3000',
];

const CACHE_CONTROL_ASSETS = 'public, max-age=31536000, stale-while-revalidate=86400, immutable';

function getOriginFromReferer(referer: string | null): string | null {
  if (!referer) return null;
  try {
    const url = new URL(referer);
    return url.origin;
  } catch {
    return null;
  }
}

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  return ALLOWED_ORIGINS.includes(origin);
}

/** The site loading its own images, on whatever host it runs: preview deployments, other local ports. */
function isSameHost(origin: string, request: NextRequest): boolean {
  const host = request.headers.get('Host') ?? request.nextUrl.host;
  return URL.canParse(origin) && new URL(origin).host === host;
}

function getCorsHeaders(
  origin: string | null,
  methods = 'GET, OPTIONS',
): Record<string, string> {
  if (!origin || !isAllowedOrigin(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept',
  };
}

const CORS_HEADERS_ALLOW_ALL: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept',
};

function computeWeakEtag(pathname: string, search: string): string {
  // Keep it short: Next's image optimizer puts this ETag in its cache file name, which must stay
  // under 255 characters. The deployment ID (Vercel) changes it when a photo is replaced under the
  // same name; elsewhere it depends on the address alone.
  const version = process.env.VERCEL_DEPLOYMENT_ID ?? '';
  const hash = createHash('sha256').update(`${version}\n${pathname}${search}`).digest('base64url');
  return `W/"${hash.slice(0, 27)}"`;
}

const IMAGE_WIDTHS = [...imageSizes.imageSizes, ...imageSizes.deviceSizes];

/** Where a photo now lives if its address is an old `/_next/image` one, or null if it has no copy. */
function getSizedImagePath(params: URLSearchParams): string | null {
  const src = params.get('url') ?? '';
  const width = Number(params.get('w'));
  if (!IMAGE_WIDTHS.includes(width)) return null;
  // Treat the query value as path segments, never as a URL. Reject ambiguous
  // encodings before constructing a path to a build-generated image.
  if (!src.startsWith('/')) return null;
  let safeSrc: string;
  try {
    const segments = src.slice(1).split('/').map(decodeURIComponent);
    if (segments.some((segment) =>
      !segment || segment === '.' || segment === '..' ||
      /[/\\%?#]/.test(segment) ||
      [...segment].some((char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127),
    )) return null;
    safeSrc = '/' + segments.map(encodeURIComponent).join('/');
  } catch {
    return null;
  }

  const sized = imageLoader({ src: safeSrc, width });
  return sized.startsWith('/images/sized/' + width + '/') && sized.endsWith('.webp') ? sized : null;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const origin = request.headers.get('Origin') ?? getOriginFromReferer(request.headers.get('Referer'));
  const isNextImage = pathname === '/_next/image';
  const isStaticImage = pathname.startsWith('/images/');
  const isAssetRoute = isStaticImage || isNextImage;
  const isContactApi = pathname === '/api/contact' || pathname.startsWith('/api/contact/');
  const isApiRoute = pathname.startsWith('/api/');

  // OPTIONS preflight: /api/contact and assets use allowlist; read-only API allows all origins
  if (request.method === 'OPTIONS') {
    const cors = isContactApi
      ? getCorsHeaders(request.headers.get('Origin'), 'POST, OPTIONS')
      : isApiRoute
        ? CORS_HEADERS_ALLOW_ALL
        : getCorsHeaders(origin || request.headers.get('Origin'));
    return new NextResponse(null, {
      status: 204,
      headers: {
        ...cors,
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  // Hotlink protection for assets: block if Referer/Origin present and not allowed
  if (isAssetRoute && request.method === 'GET') {
    if (origin && !isAllowedOrigin(origin) && !isSameHost(origin, request)) {
      // Never cacheable: next.config.ts gives images a year, and a CDN that stores this refusal
      // would then serve it to the site's own visitors in place of the photo.
      return new NextResponse('Forbidden', {
        status: 403,
        headers: { 'Cache-Control': 'private, no-store' },
      });
    }

    // Do not override Cache-Control / ETag on Next.js image optimizer (dev cache + warnings).
    if (isNextImage) {
      // Production makes its own sizes, but pages opened before that change, and other sites, still
      // ask for the old addresses.
      const sizedPath =
        process.env.NODE_ENV === 'production' ? getSizedImagePath(request.nextUrl.searchParams) : null;
      if (sizedPath) {
        // Set only the pathname on the current URL, rather than resolving a
        // user-derived URL against it. Never allow a different origin.
        const destination = request.nextUrl.clone();
        destination.pathname = sizedPath;
        destination.search = '';
        destination.hash = '';
        if (
          destination.origin === request.nextUrl.origin &&
          destination.pathname.startsWith('/images/sized/')
        ) {
          return NextResponse.redirect(destination);
        }
      }

      const res = NextResponse.next();
      const cors = getCorsHeaders(request.headers.get('Origin'));
      Object.entries(cors).forEach(([k, v]) => res.headers.set(k, v));
      return res;
    }

    // ETag and 304 for GET static images under /images/
    const etag = computeWeakEtag(pathname, search);
    // If-None-Match may list several tags and compares them ignoring W/. `*` is left to the file
    // server, which knows whether the file exists.
    const opaqueTag = (tag: string) => tag.trim().replace(/^W\//, '');
    const etagMatch = request.headers
      .get('If-None-Match')
      ?.split(',')
      .some((tag) => opaqueTag(tag) === opaqueTag(etag));
    if (etagMatch) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          'Cache-Control': CACHE_CONTROL_ASSETS,
        },
      });
    }

    const res = NextResponse.next();
    // Cache-Control comes from next.config.ts: only images that exist may be stored for long, and
    // this runs before anyone knows whether the file is there.
    res.headers.set('ETag', etag);
    const cors = getCorsHeaders(request.headers.get('Origin'));
    Object.entries(cors).forEach(([k, v]) => res.headers.set(k, v));
    return res;
  }

  // API routes: restrict write endpoints to allowed origins; add CORS allow-all and 1-day cache for read GET
  if (isApiRoute) {
    const res = NextResponse.next();
    if (isContactApi) {
      const cors = getCorsHeaders(request.headers.get('Origin'), 'POST, OPTIONS');
      Object.entries(cors).forEach(([k, v]) => res.headers.set(k, v));
      res.headers.set('Cache-Control', 'no-store');
      return res;
    }
    Object.entries(CORS_HEADERS_ALLOW_ALL).forEach(([k, v]) => res.headers.set(k, v));
    if (request.method === 'GET' && !setsOwnCacheControl(pathname)) {
      res.headers.set('Cache-Control', API_CACHE_CONTROL);
    }
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*', '/images/:path*', '/_next/image'],
};
