import { describe, expect, it } from 'vitest';
import { isPointOutsideRect, type RectLike } from '@/lib/dialog-utils';

const rect: RectLike = {
  left: 100,
  right: 500,
  top: 80,
  bottom: 420,
};

describe('isPointOutsideRect', () => {
  it('returns false for points inside the rect', () => {
    expect(isPointOutsideRect(300, 250, rect)).toBe(false);
  });

  it('returns false for points exactly on the rect edges', () => {
    expect(isPointOutsideRect(100, 80, rect)).toBe(false);
    expect(isPointOutsideRect(500, 420, rect)).toBe(false);
  });

  it('returns true for points to the left or right of the rect', () => {
    expect(isPointOutsideRect(99, 250, rect)).toBe(true);
    expect(isPointOutsideRect(501, 250, rect)).toBe(true);
  });

  it('returns true for points above or below the rect', () => {
    expect(isPointOutsideRect(300, 79, rect)).toBe(true);
    expect(isPointOutsideRect(300, 421, rect)).toBe(true);
  });
});
