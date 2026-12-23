/**
 * Security headers applied site-wide via next.config.ts.
 * See docs/security-headers.md for Cloudflare vs Next.js responsibilities.
 */

import { CSP_IMAGE_HOSTS } from './image-hosts';

/** React DevTools needs eval() in development; never allow it in production. */
const SCRIPT_SRC = [
  'script-src',
  "'self'",
  "'unsafe-inline'",
  ...(process.env.NODE_ENV !== 'production' ? ["'unsafe-eval'"] : []),
  'https://www.googletagmanager.com',
  'https://www.google-analytics.com',
  'https://va.vercel-scripts.com',
].join(' ');

const CSP_DIRECTIVES = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  SCRIPT_SRC,
  ["style-src", "'self'", "'unsafe-inline'"].join(' '),
  [
    'font-src',
    "'self'",
    'data:',
    'https://tiles.basemaps.cartocdn.com',
    'https://*.basemaps.cartocdn.com',
  ].join(' '),
  [
    'img-src',
    "'self'",
    'data:',
    'blob:',
    'https://maps.wanderstories.space',
    'https://tiles.basemaps.cartocdn.com',
    'https://*.basemaps.cartocdn.com',
    ...CSP_IMAGE_HOSTS,
  ].join(' '),
  [
    'connect-src',
    "'self'",
    'https://www.google-analytics.com',
    'https://*.google-analytics.com',
    // Google's GA4 list "without any Ads features"; the advertising hosts
    // (doubleclick.net and the rest) are left out. See docs/security-headers.md.
    'https://www.googletagmanager.com',
    'https://*.google.com',
    'https://vitals.vercel-insights.com',
    'https://va.vercel-insights.com',
    // MapLibre collaborators globe (style, tiles, sprites, glyphs)
    'https://maps.wanderstories.space',
    'https://tiles.basemaps.cartocdn.com',
    'https://*.basemaps.cartocdn.com',
  ].join(' '),
  // MapLibre may create Web Workers from blob: URLs (kept for compatibility)
  ["worker-src", "'self'", 'blob:'].join(' '),
  [
    'frame-src',
    "'self'",
    'https://www.google.com',
    'https://umap.openstreetmap.fr',
  ].join(' '),
] as const;

export const CONTENT_SECURITY_POLICY = CSP_DIRECTIVES.join('; ');

const getCspHeader = () => {
  if (process.env.CSP_REPORT_ONLY === '1') {
    return {
      key: 'Content-Security-Policy-Report-Only',
      value: CONTENT_SECURITY_POLICY,
    } as const;
  }
  return {
    key: 'Content-Security-Policy',
    value: CONTENT_SECURITY_POLICY,
  } as const;
};

export const SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'same-origin' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
  getCspHeader(),
] as const;
