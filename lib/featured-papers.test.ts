import { describe, expect, it } from 'vitest';
import { featuredPapers } from '@/data/featured-papers';
import papers from '@/data/papers.json';

interface PaperRecord {
  title?: string;
  doi?: string;
}

const stripDoiHost = (value: string): string =>
  value.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').toLowerCase();
const titlesByDoi = new Map(
  Object.values(papers as Record<string, PaperRecord>)
    .filter((paper) => paper.doi)
    .map((paper) => [stripDoiHost(paper.doi as string), paper.title]),
);

describe('featuredPapers', () => {
  it.each(featuredPapers.map((paper) => [paper.journal, paper] as const))(
    'shows the published title for %s',
    (_journal, paper) => {
      expect(paper.title).toBe(titlesByDoi.get(stripDoiHost(paper.url)));
    },
  );
});
