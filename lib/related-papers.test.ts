import { describe, expect, it } from 'vitest';
import { getPapers } from './papers';
import type { Paper } from './paper-shared';
import { getPapersForTopic, type ResearchTopic } from './related-papers';

const paper = (title: string): Paper => ({
  filename: `${title}.pdf`,
  name: title,
  title,
  year: 2025,
  url: `/papers/${title}.pdf`,
});

describe('getPapersForTopic', () => {
  it('matches topic words in the title and keeps the given order', () => {
    const papers = [paper('Shark conservation now'), paper('Fin shape'), paper('Reef fisheries')];
    expect(getPapersForTopic(papers, 'conservation').map((item) => item.title)).toEqual([
      'Shark conservation now',
      'Reef fisheries',
    ]);
  });

  it('does not treat "conserved" as conservation', () => {
    expect(getPapersForTopic([paper('A limit conserved across life stages')], 'conservation')).toEqual([]);
  });

  it('ignores markup and repeated titles', () => {
    const papers = [paper('<i>Ocean</i>  acidification'), paper('Ocean acidification')];
    expect(getPapersForTopic(papers, 'climate-change')).toHaveLength(1);
  });

  it('respects the limit', () => {
    const papers = Array.from({ length: 9 }, (_, index) => paper(`Warming ${index}`));
    expect(getPapersForTopic(papers, 'climate-change', 3)).toHaveLength(3);
  });

  it.each<ResearchTopic>([
    'environmental-stressors',
    'climate-change',
    'conservation',
    'in-vivo-protocols',
    'future-environments',
  ])('finds published papers for %s', (topic) => {
    expect(getPapersForTopic(getPapers(), topic, 3)).toHaveLength(3);
  });
});
