import { describe, expect, it } from 'vitest';
import { needsPlainAnchor } from './link-target';

describe('needsPlainAnchor', () => {
  it.each([
    'https://doi.org/10.1/x',
    'mailto:someone@example.com',
    '/papers/Rummer%20et%20al%202020.pdf',
    '/papers/a.pdf#page=2',
    '/media-kit/logos.zip',
  ])('is true for %s', (href) => {
    expect(needsPlainAnchor(href)).toBe(true);
  });

  it.each(['/', '/publications', '/publications/Some%20paper%202020', '#mission'])(
    'is false for %s',
    (href) => {
      expect(needsPlainAnchor(href)).toBe(false);
    },
  );
});
