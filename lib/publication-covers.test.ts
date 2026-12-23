import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FeaturedCoverImages } from '@/components/publications/FeaturedCoverImages';
import papers from '@/data/papers.json';
import {
  isJournalCover,
  publicationCovers,
  type PublicationCover,
} from '@/data/publication-covers';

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

const unproven: PublicationCover = {
  journal: 'Journal',
  issue: 'Vol 1',
  description: 'A paper',
  year: 2020,
  url: 'https://doi.org/10.0000/example',
};

const render = (covers: PublicationCover[]) =>
  renderToStaticMarkup(createElement(FeaturedCoverImages, { covers }));

describe('journal cover claims', () => {
  it('does not call an entry a cover without a source or an image', () => {
    expect(isJournalCover(unproven)).toBe(false);
    expect(render([unproven])).not.toMatch(/cover/i);
  });

  it('calls an entry a cover when it has a source, and links it', () => {
    const coverSource = 'https://example.org/issue';
    const html = render([{ ...unproven, coverSource }]);
    expect(html).toContain('On the journal cover');
    expect(html).toContain(`href="${coverSource}"`);
  });

  it('calls an entry a cover when it has an image', () => {
    const html = render([{ ...unproven, image: '/images/covers/example.jpg' }]);
    expect(html).toContain('On the journal cover');
    expect(html).toContain('alt="Journal cover, Vol 1"');
  });

  it('says cover on the page only if some entry is proven', () => {
    expect(/cover/i.test(render(publicationCovers))).toBe(publicationCovers.some(isJournalCover));
  });
});
