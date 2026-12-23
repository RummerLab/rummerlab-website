import { describe, expect, it } from 'vitest';
import papers from '../data/papers.json';
import { getCleanAbstract } from './paper-abstract';

describe('getCleanAbstract', () => {
  it.each([
    ['ABSTRACT\n Phenotypic integration', 'Phenotypic integration'],
    ['Abstract\n \n Elasmobranch fishes', 'Elasmobranch fishes'],
    ['Abstract: Reef sharks', 'Reef sharks'],
    ['AbstractClimate change', 'Climate change'],
    ['ABSTRACTThe gill', 'The gill'],
    ['Summary\n \n \n \n A range of traits', 'A range of traits'],
    ['SUMMARY\n Erythropoietin (EPO)', 'Erythropoietin (EPO)'],
    ['Summary: Reef sharks', 'Reef sharks'],
    ['SummaryClimate change', 'Climate change'],
    ['SUMMARYDuring a generalized acidosis', 'During a generalized acidosis'],
    ['SUMMARYLike most teleosts', 'Like most teleosts'],
  ])('drops the label from %j', (input, expected) => {
    expect(getCleanAbstract(input)).toBe(expected);
  });

  it('leaves ordinary text alone', () => {
    expect(getCleanAbstract('Abstraction is hard.')).toBe('Abstraction is hard.');
    expect(getCleanAbstract('Abstract reasoning in fishes.')).toBe('Abstract reasoning in fishes.');
    expect(getCleanAbstract('ABSTRACTS OF THE MEETING')).toBe('ABSTRACTS OF THE MEETING');
    expect(getCleanAbstract('Summary statistics were calculated.')).toBe(
      'Summary statistics were calculated.',
    );
    expect(getCleanAbstract('Summary of the workshop.')).toBe('Summary of the workshop.');
    expect(getCleanAbstract('Summarys and SUMMARYS')).toBe('Summarys and SUMMARYS');
    expect(getCleanAbstract('Coral reefs\nare warming.')).toBe('Coral reefs are warming.');
  });
});

describe('data/papers.json abstracts', () => {
  it('do not start with an "Abstract" or "Summary" label', () => {
    const labelled = Object.entries(papers as Record<string, { abstract?: string }>)
      .filter(([, { abstract }]) => {
        if (!abstract) return false;
        return getCleanAbstract(abstract) !== abstract.trim().replace(/\s+/g, ' ');
      })
      .map(([filename]) => filename);
    expect(labelled).toEqual([]);
  });
});
