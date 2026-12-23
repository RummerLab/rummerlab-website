import { describe, expect, it } from 'vitest';
import { getPaperSearchText, matchesPaperQuery } from './paper-search';
import type { Paper } from './paper-shared';

const paper: Paper = {
  filename: 'x.pdf',
  name: 'x',
  title: 'CO₂ and the epaulette shark (<i>Hemiscyllium ocellatum</i>)',
  authors: ['Björn Illing', 'Jodie L. Rummer'],
  journal: 'Conservation Physiology',
  year: 2023,
  url: '/papers/x.pdf',
};
const matches = (query: string) => matchesPaperQuery(getPaperSearchText(paper), query);

describe('paper search', () => {
  it.each(['epaulette', 'RUMMER 2023', 'bjorn', 'Björn', 'hemiscyllium ocellatum', 'co2', 'conservation shark'])(
    'finds the paper for "%s"',
    (query) => {
      expect(matches(query)).toBe(true);
    },
  );

  it('needs every word to match', () => {
    expect(matches('epaulette salmon')).toBe(false);
  });

  it('does not match markup', () => {
    expect(matches('<i>')).toBe(true);
    expect(getPaperSearchText(paper)).not.toContain('<');
  });

  it('matches everything for an empty query', () => {
    expect(matches('   ')).toBe(true);
  });
});
