import { describe, expect, it } from 'vitest';
import { getCleanAbstract } from './paper-abstract';

describe('getCleanAbstract', () => {
  it.each([
    ['ABSTRACT\n Phenotypic integration', 'Phenotypic integration'],
    ['Abstract\n \n Elasmobranch fishes', 'Elasmobranch fishes'],
    ['Abstract: Reef sharks', 'Reef sharks'],
  ])('drops the label from %j', (input, expected) => {
    expect(getCleanAbstract(input)).toBe(expected);
  });

  it('leaves ordinary text alone', () => {
    expect(getCleanAbstract('Abstraction is hard.')).toBe('Abstraction is hard.');
    expect(getCleanAbstract('Coral reefs\nare warming.')).toBe('Coral reefs are warming.');
  });
});
