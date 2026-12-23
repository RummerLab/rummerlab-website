import { describe, expect, it } from 'vitest';
import { RESEARCH_THEMES } from '@/data/research-themes';
import { getPhotoCredit } from './photo-credit';

describe('getPhotoCredit', () => {
  it('reads the credit from the gallery', () => {
    expect(getPhotoCredit('/images/gallery/epaulette-shark-shallow-habitat-gaskell.jpg')).toBe(
      'Photo: Johnny Gaskell',
    );
  });

  it('returns undefined for photos outside the gallery', () => {
    expect(getPhotoCredit('/images/team/someone.jpg')).toBeUndefined();
  });

  it.each(RESEARCH_THEMES.map((theme) => [theme.title, theme.photo] as const))(
    'matches the credit written on the %s theme',
    (_title, photo) => {
      expect(photo.credit).toBe(getPhotoCredit(photo.src));
    },
  );
});
