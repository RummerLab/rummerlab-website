import { describe, expect, it } from 'vitest';
import { CONTENT_SECURITY_POLICY } from './security-headers';

const directives = new Map(
  CONTENT_SECURITY_POLICY.split('; ').map((directive) => {
    const [name, ...sources] = directive.split(' ');
    return [name, sources];
  }),
);

/** CSP host matching for https sources: `*.` covers subdomains only. */
const allows = (directive: string, url: string): boolean => {
  const { hostname } = new URL(url);
  return (directives.get(directive) ?? []).some((source) => {
    if (!source.startsWith('https://')) return false;
    const host = source.slice('https://'.length);
    if (host.startsWith('*.')) return hostname.endsWith(host.slice(1));
    return hostname === host;
  });
};

describe('Content-Security-Policy connect-src', () => {
  it.each([
    'https://www.google-analytics.com/g/collect',
    'https://region1.google-analytics.com/g/collect',
    'https://analytics.google.com/g/collect',
    'https://www.google.com/g/collect',
    'https://www.googletagmanager.com/gtag/js',
  ])('allows Google Analytics measurement at %s', (url) => {
    expect(allows('connect-src', url)).toBe(true);
  });

  it.each([
    'https://stats.g.doubleclick.net/g/collect',
    'https://googleads.g.doubleclick.net/',
    'https://ad.doubleclick.net/',
    'https://pagead2.googlesyndication.com/',
    'https://www.google.com.au/g/collect',
    'https://cloudflareinsights.com/cdn-cgi/rum',
  ])('refuses %s', (url) => {
    expect(allows('connect-src', url)).toBe(false);
  });
});

describe('Content-Security-Policy script-src', () => {
  it('refuses the Cloudflare Web Analytics script', () => {
    expect(
      allows(
        'script-src',
        'https://static.cloudflareinsights.com/beacon.min.js',
      ),
    ).toBe(false);
  });
});
