import { describe, expect, it } from 'vitest';
import papers from '@/data/papers.json';
import { publicationCovers } from '@/data/publication-covers';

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

describe('publicationCovers', () => {
  it.each(publicationCovers.map((cover) => [cover.journal, cover] as const))(
    'shows the published title for %s',
    (_journal, cover) => {
      expect(cover.description).toBe(titlesByDoi.get(stripDoiHost(cover.url)));
    },
  );
});
