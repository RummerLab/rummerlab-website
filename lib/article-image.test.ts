import { describe, expect, it } from 'vitest';
import { isValidImageUrl } from './article-image';
import { REMOTE_IMAGE_HOSTNAMES } from './image-hosts';
import { CONTENT_SECURITY_POLICY } from './security-headers';

describe('isValidImageUrl', () => {
  it.each([
    'https://i0.wp.com/wp-content/uploads/2026/03/reef-shark.jpg',
    'https://i0.wp.com/download/shadow-reef.webp?w=800',
    'https://i0.wp.com/images/header-photo.jpg',
    'https://i0.wp.com/iconic-silicon-buttonwood.png',
    'https://i0.wp.com/logon/bannerfish-adult.jpeg',
    'http://i0.wp.com/photo.JPG',
  ])('accepts the photo %s', (url) => {
    expect(isValidImageUrl(url)).toBe(true);
  });

  it.each([
    'https://images.theconversation.com/files/12345/original',
    'https://lh3.googleusercontent.com/abc123=w800',
    'https://i0.wp.com/example.org/reef',
    'https://live-production.wcms.abc-cdn.net.au/0a1b2c',
  ])('accepts an allowed host with no extension: %s', (url) => {
    expect(isValidImageUrl(url)).toBe(true);
  });

  it.each([
    'https://i0.wp.com/ads/summer.jpg',
    'https://i0.wp.com/ad-300x250.png',
    'https://i0.wp.com/img/reef_ad.gif',
    'https://ads.wp.com/summer.jpg',
    'https://ad.doubleclick.net/ddm/ad/N123.jpg',
    'https://d1.cloudfront.net/advert/summer.jpg',
    'https://i0.wp.com/site-logo.png',
    'https://i0.wp.com/favicon.png',
    'https://i0.wp.com/icons/share.svg',
    'https://i0.wp.com/gravatar.com/avatar/abc.jpg',
    'https://i0.wp.com/banner2.jpg',
    'https://i0.wp.com/share_button.png',
  ])('rejects the advert or page furniture %s', (url) => {
    expect(isValidImageUrl(url)).toBe(false);
  });

  it.each([
    'https://counter.theconversation.com/content/1/count.gif',
    'https://stats.wp.com/g.gif?blog=1',
    'https://pixel.wp.com/g.gif?v=ext',
    'https://www.facebook.com/tr?id=1&ev=PageView',
    'https://analytics.wp.com/collect.gif',
    'https://i0.wp.com/img/1x1.gif',
    'https://i0.wp.com/pixel.png',
    'https://scholar.google.com/citations/abc.jpg',
  ])('rejects the tracking or stand-in address %s', (url) => {
    expect(isValidImageUrl(url)).toBe(false);
  });

  it.each([
    'https://evilwp.com/reef',
    'https://wp.com.example.org/reef',
    'https://wp.com/reef.jpg',
    'https://cdn.media.guim.co.uk/reef.jpg',
    'https://example.org/?from=wp.com',
  ])('rejects the look-alike host %s', (url) => {
    expect(isValidImageUrl(url)).toBe(false);
  });

  it.each([
    'https://example.org/reef.jpg',
    'https://cosmosmagazine.com/reef.jpg',
    'https://forbesimg.com/reef',
    'https://oceanographicmagazine.com/reef.jpg',
    'https://i0.wp.com:8443/reef.jpg',
  ])('rejects an address the policy would block: %s', (url) => {
    expect(isValidImageUrl(url)).toBe(false);
  });

  it.each([
    'https://rummerlab.com/images/reef.jpg',
    'https://physioshark.org/images/reef.jpg',
  ])('accepts a photo from our own sites: %s', (url) => {
    expect(isValidImageUrl(url)).toBe(true);
  });

  it('accepts no host that the Content-Security-Policy blocks', () => {
    const sources = CONTENT_SECURITY_POLICY.split('; ')
      .find((directive) => directive.startsWith('img-src '))!
      .split(' ')
      .slice(1);
    // 'self' is the site itself; `https://*.x` covers subdomains of x only.
    const isAllowedByPolicy = (host: string) =>
      host === 'rummerlab.com' ||
      sources.some((source) =>
        source.startsWith('https://*.')
          ? host.endsWith(source.slice('https://*'.length))
          : source === `https://${host}`,
      );

    const listed = REMOTE_IMAGE_HOSTNAMES.map((host) => host.replace('**.', ''));
    const hosts = [
      ...listed,
      ...listed.flatMap((host) => [`a.${host}`, `a.b.${host}`, `evil${host}`]),
      'rummerlab.com',
      'www.rummerlab.com',
      'example.org',
      'cosmosmagazine.com',
      'forbesimg.com',
      'oceanographicmagazine.com',
    ];
    const accepted = hosts.filter(
      (host) =>
        isValidImageUrl(`https://${host}/reef`) ||
        isValidImageUrl(`https://${host}/reef.jpg`),
    );

    expect(accepted.length).toBeGreaterThan(10);
    expect(accepted.filter((host) => !isAllowedByPolicy(host))).toEqual([]);
  });

  it.each([
    '',
    'not a url',
    '/images/reef.jpg',
    'javascript:alert(1)//reef.jpg',
    'data:image/png;base64,AAAA.png',
    'ftp://example.org/reef.jpg',
    'https://example.org/article',
  ])('rejects junk input %j', (url) => {
    expect(isValidImageUrl(url)).toBe(false);
  });
});
