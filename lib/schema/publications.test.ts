import { describe, expect, it } from 'vitest';
import { serializeJsonLd } from '@/lib/json-ld';
import type { Paper } from '@/lib/paper-shared';
import { getPapers } from '@/lib/papers';
import {
  buildOrganizationSchema,
  buildPublicationsListingSchema,
  buildScholarlyArticleSchema,
} from './publications';

const basePaper: Paper = {
  filename: 'Example Paper 2025.pdf',
  name: 'Example Paper 2025',
  title: 'Thermal tolerance in <i>Carcharhinus melanopterus</i>',
  year: 2025,
  url: '/papers/Example%20Paper%202025.pdf',
  authors: ['Jodie L. Rummer', 'Ian A. Bouyoucos'],
  journal: 'Journal of Fish Biology',
  doi: 'https://doi.org/10.1111/jfb.12345',
  abstract: 'Studying reef shark <b>physiology</b> in Moorea.',
  published: '2025-06-15',
  scholar_pub_id: 'ynWS968AAAAJ:abc',
};

describe('buildOrganizationSchema', () => {
  it('returns RummerLab organization metadata and PI details', () => {
    const org = buildOrganizationSchema();
    expect(org['@type']).toBe('Organization');
    expect(org.name).toBe('RummerLab');
    expect(org.url).toBe('https://rummerlab.com');
    expect(org.member).toMatchObject({
      '@type': 'Person',
      name: 'Jodie L. Rummer',
      affiliation: { '@type': 'Organization', name: 'James Cook University' },
    });
  });
});

describe('buildScholarlyArticleSchema', () => {
  it('strips HTML formatting, normalizes DOIs, and builds journal Periodical schema', () => {
    const schema = buildScholarlyArticleSchema(basePaper, {
      doi: '10.1111/jfb.12345',
      gscholar: 42,
      crossref: 10,
      altmetric: 5,
    });

    expect(schema['@type']).toBe('ScholarlyArticle');
    expect(schema.headline).toBe('Thermal tolerance in Carcharhinus melanopterus');
    expect(schema.abstract).toBe('Studying reef shark physiology in Moorea.');
    expect(schema.datePublished).toBe('2025-06-15');
    expect(schema.isPartOf).toEqual({
      '@type': 'Periodical',
      name: 'Journal of Fish Biology',
    });
    expect(schema.identifier).toEqual({
      '@type': 'PropertyValue',
      propertyID: 'DOI',
      value: '10.1111/jfb.12345',
    });
    expect(schema.encoding).toEqual({
      '@type': 'MediaObject',
      contentUrl: 'https://rummerlab.com/papers/Example%20Paper%202025.pdf',
      encodingFormat: 'application/pdf',
    });
    expect(schema.interactionStatistic).toEqual({
      '@type': 'InteractionCounter',
      interactionType: 'https://schema.org/CiteAction',
      userInteractionCount: 42,
    });
  });

  it('handles Book chapters, fallback year dates, and omits zero citation counters', () => {
    const bookPaper: Paper = {
      filename: 'Chapter 2024.pdf',
      name: 'Chapter 2024',
      year: 2024,
      url: '/papers/Chapter%202024.pdf',
      book: 'Advances in Marine Biology',
    };
    const schema = buildScholarlyArticleSchema(bookPaper, {
      doi: '',
      gscholar: 0,
      crossref: 0,
      altmetric: 0,
    });

    expect(schema.datePublished).toBe('2024-01-01');
    expect(schema.isPartOf).toEqual({
      '@type': 'Book',
      name: 'Advances in Marine Biology',
    });
    expect(schema.interactionStatistic).toBeUndefined();

    const noMetricsSchema = buildScholarlyArticleSchema(bookPaper, null);
    expect(noMetricsSchema.interactionStatistic).toBeUndefined();
  });
});

describe('published paper schemas', () => {
  it('contain no HTML entities once serialized', () => {
    const papers = getPapers();
    expect(papers.length).toBeGreaterThan(0);
    for (const paper of papers) {
      const text = JSON.stringify(JSON.parse(serializeJsonLd(buildScholarlyArticleSchema(paper))));
      expect(text, paper.filename).not.toMatch(/&(?:amp|lt|gt);/);
    }
  });
});

describe('buildPublicationsListingSchema', () => {
  it('builds a CollectionPage graph with ordered ItemList entries', () => {
    const listing = buildPublicationsListingSchema([basePaper]);
    expect(listing['@graph']).toHaveLength(2);
    const collectionPage = listing['@graph'][1] as {
      '@type': string;
      mainEntity: { numberOfItems: number; itemListElement: Array<{ position: number; url: string }> };
    };
    expect(collectionPage['@type']).toBe('CollectionPage');
    expect(collectionPage.mainEntity.numberOfItems).toBe(1);
    expect(collectionPage.mainEntity.itemListElement[0]).toMatchObject({
      position: 1,
      url: 'https://rummerlab.com/publications/Example%20Paper%202025',
    });
  });
});
