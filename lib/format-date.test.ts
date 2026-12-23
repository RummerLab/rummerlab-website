import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDate } from './format-date';

describe('formatDate', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('formats a calendar date', () => {
    expect(formatDate('2026-10-05')).toBe('October 5, 2026');
  });

  it.each(['America/Los_Angeles', 'Australia/Brisbane', 'UTC'])(
    'gives the same day in %s',
    (timeZone) => {
      vi.stubEnv('TZ', timeZone);
      expect(formatDate('2026-10-05')).toBe('October 5, 2026');
      expect(formatDate('2026-01-04T12:00:00+10:00')).toBe('January 4, 2026');
    },
  );

  it('returns the input when it is not a date', () => {
    expect(formatDate('forthcoming')).toBe('forthcoming');
  });
});
