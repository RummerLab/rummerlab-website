import { describe, expect, it } from 'vitest';
import { buildPublicationsRss } from './publications-feed';

describe('buildPublicationsRss', () => {
  it('generates valid RSS 2.0 XML with atom self-link, escaped text, and items', () => {
    const xml = buildPublicationsRss('https://rummerlab.com');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(xml).toContain('<title>RummerLab Publications</title>');
    expect(xml).toContain('<link>https://rummerlab.com/publications</link>');
    expect(xml).toContain(
      '<atom:link href="https://rummerlab.com/publications/feed.xml" rel="self" type="application/rss+xml" />',
    );
    expect(xml).toContain('<item>');
    expect(xml).toContain('<guid isPermaLink="true">https://rummerlab.com/publications/');
  });

  it('leaves italic markup out of titles', () => {
    const xml = buildPublicationsRss('https://rummerlab.com');
    expect(xml).toContain('Hemiscyllium ocellatum');
    expect(xml).not.toMatch(/&lt;\/?i&gt;/);
  });

  it('escapes XML special characters and includes PDF enclosures where available', () => {
    const xml = buildPublicationsRss('https://rummerlab.com');
    expect(xml).toContain('<enclosure url="https://rummerlab.com/papers/');
    expect(xml).toContain('type="application/pdf"');
    expect(xml).toContain('<category domain="doi">');
    // Verify no bare unescaped ampersands appear outside entity references.
    expect(xml).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/);
  });
});
