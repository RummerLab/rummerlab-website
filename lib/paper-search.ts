import type { Paper } from '@/lib/paper-shared';

const normalize = (text: string): string =>
  text
    .replace(/<[^>]*>/g, ' ')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();

/** Everything a visitor might type to find a paper, ready for `matchesPaperQuery`. */
export const getPaperSearchText = (paper: Paper): string =>
  normalize(
    [paper.title ?? paper.name, ...(paper.authors ?? []), paper.journal, paper.book, paper.year]
      .filter(Boolean)
      .join(' '),
  );

/** True when every word of the query appears. Ignores case, accents and markup. */
export const matchesPaperQuery = (searchText: string, query: string): boolean =>
  normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => searchText.includes(term));
