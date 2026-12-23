import type { RemotePattern } from 'next/dist/shared/lib/image-config';

/**
 * Shared allowlist of external image hostnames used both by Next.js image
 * optimization (`next.config.ts`) and the `Content-Security-Policy` `img-src`
 * directive (`lib/security-headers.ts`).
 */
export const REMOTE_IMAGE_HOSTNAMES = [
  'physioshark.org',
  'jodierummer.com',
  'fenuafindex.com',
  'scholar.google.com',
  'scholar.googleusercontent.com',
  '**.cdninstagram.com',
  'platform-lookaside.fbsbx.com',
  // News sources
  'media.guim.co.uk',
  'imageio.forbes.com',
  '**.abc-cdn.net.au',
  '**.googleusercontent.com',
  '**.wp.com',
  '**.wordpress.com',
  '**.cloudfront.net',
  '**.amazonaws.com',
  'images.theconversation.com',
] as const;

export type RemoteImageHostname = (typeof REMOTE_IMAGE_HOSTNAMES)[number];

/**
 * Whether a host name matches an entry in the list above. As in Next.js and the
 * policy, `**.example.com` covers subdomains but not `example.com` itself.
 */
export function matchesImageHost(hostname: string, pattern: string): boolean {
  if (pattern.startsWith('**.')) {
    return hostname.endsWith(pattern.slice(2));
  }
  return hostname === pattern;
}

export const REMOTE_IMAGE_PATTERNS: RemotePattern[] = REMOTE_IMAGE_HOSTNAMES.map(
  (hostname) => ({
    protocol: 'https',
    hostname,
  }),
);

export const CSP_IMAGE_HOSTS: string[] = REMOTE_IMAGE_HOSTNAMES.map((hostname) =>
  hostname.startsWith('**.')
    ? `https://*.${hostname.slice(3)}`
    : `https://${hostname}`,
);
