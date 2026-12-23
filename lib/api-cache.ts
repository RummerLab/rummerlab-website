/** What proxy.ts gives read-only API responses. */
export const API_CACHE_CONTROL = 'public, max-age=86400, stale-while-revalidate=3600';

/** For an empty, stand-in or error response, so that nobody keeps it for a day. */
export const API_RETRY_CACHE_CONTROL = 'public, max-age=300';

/**
 * Routes that depend on the Scholar or metrics services set Cache-Control
 * themselves, because only they know whether those answered. proxy.ts would overwrite their header.
 */
export const setsOwnCacheControl = (pathname: string): boolean =>
  /^\/api\/(avatar|papers\/metrics|publication\/[^/]+|scholar\/[^/]+(\/(collaborators|publications|(altmetric|google-citations)\/.+))?)\/?$/.test(
    pathname,
  );

export const scholarCacheHeaders = (hasData: boolean): { 'Cache-Control': string } => ({
  'Cache-Control': hasData ? API_CACHE_CONTROL : API_RETRY_CACHE_CONTROL,
});
