import { describe, expect, it } from 'vitest';
import { isValidImageUrl } from './article-image';

describe('isValidImageUrl', () => {
  it.each([
    'https://example.org/wp-content/uploads/2026/03/reef-shark.jpg',
    'https://example.org/download/shadow-reef.webp?w=800',
    'https://example.org/images/header-photo.jpg',
    'https://example.org/iconic-silicon-buttonwood.png',
    'https://example.org/logon/bannerfish-adult.jpeg',
    'http://example.org/photo.JPG',
  ])('accepts the photo %s', (url) => {
    expect(isValidImageUrl(url)).toBe(true);
  });

  it.each([
    'https://images.theconversation.com/files/12345/original',
    'https://lh3.googleusercontent.com/abc123=w800',
    'https://i0.wp.com/example.org/reef',
    'https://live-production.wcms.abc-cdn.net.au/0a1b2c',
    'https://wp.com/reef',
  ])('accepts an allowed host with no extension: %s', (url) => {
    expect(isValidImageUrl(url)).toBe(true);
  });

  it.each([
    'https://example.org/ads/summer.jpg',
    'https://example.org/ad-300x250.png',
    'https://example.org/img/reef_ad.gif',
    'https://ads.example.org/summer.jpg',
    'https://ad.doubleclick.net/ddm/ad/N123.jpg',
    'https://d1.cloudfront.net/advert/summer.jpg',
    'https://example.org/site-logo.png',
    'https://example.org/favicon.png',
    'https://example.org/icons/share.svg',
    'https://www.gravatar.com/avatar/abc.jpg',
    'https://example.org/banner2.jpg',
    'https://example.org/share_button.png',
  ])('rejects the advert or page furniture %s', (url) => {
    expect(isValidImageUrl(url)).toBe(false);
  });

  it.each([
    'https://counter.theconversation.com/content/1/count.gif',
    'https://stats.wp.com/g.gif?blog=1',
    'https://pixel.wp.com/g.gif?v=ext',
    'https://www.facebook.com/tr?id=1&ev=PageView',
    'https://analytics.example.org/collect.gif',
    'https://example.org/img/1x1.gif',
    'https://example.org/pixel.png',
    'https://news.google.com/api/attachments/abc.jpg',
  ])('rejects the tracking or stand-in address %s', (url) => {
    expect(isValidImageUrl(url)).toBe(false);
  });

  it.each([
    'https://evilwp.com/reef',
    'https://wp.com.example.org/reef',
    'https://example.org/?from=wp.com',
  ])('rejects the look-alike host %s', (url) => {
    expect(isValidImageUrl(url)).toBe(false);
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
