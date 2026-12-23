import { describe, expect, it } from 'vitest';
import { getInitials } from './initials';

describe('getInitials', () => {
  it.each([
    ['Wayne Bennett', 'WB'],
    ['Dr. Jodie L. Rummer', 'JR'],
    ['Prof Nann Fangue', 'NF'],
    ['Éric Clua', 'ÉC'],
    ['Cher', 'C'],
    ['', '?'],
  ])('%s -> %s', (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });
});
