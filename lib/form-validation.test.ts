import { describe, expect, it } from 'vitest';
import { getFieldValidationMessage, mergeDescribedBy } from '@/lib/form-validation';

describe('mergeDescribedBy', () => {
  it('adds errorId when include is true and current is empty', () => {
    expect(mergeDescribedBy(undefined, 'name-error', true)).toBe('name-error');
    expect(mergeDescribedBy('', 'name-error', true)).toBe('name-error');
  });

  it('preserves existing hint IDs when adding or removing errorId', () => {
    expect(mergeDescribedBy('email-hint', 'email-error', true)).toBe(
      'email-hint email-error',
    );
    expect(mergeDescribedBy('email-hint email-error', 'email-error', false)).toBe(
      'email-hint',
    );
  });

  it('does not duplicate errorId if already present', () => {
    expect(mergeDescribedBy('email-hint email-error', 'email-error', true)).toBe(
      'email-hint email-error',
    );
  });

  it('returns undefined when removing the last token', () => {
    expect(mergeDescribedBy('name-error', 'name-error', false)).toBeUndefined();
  });
});

describe('getFieldValidationMessage', () => {
  it('explains expected email format on typeMismatch and valueMissing', () => {
    expect(
      getFieldValidationMessage('email', {
        valueMissing: false,
        typeMismatch: true,
        tooShort: false,
      }),
    ).toContain('you@example.com');
    expect(
      getFieldValidationMessage('email', {
        valueMissing: true,
        typeMismatch: false,
        tooShort: false,
      }),
    ).toContain('you@example.com');
  });

  it('returns clear prompts for name, subject, and message', () => {
    expect(
      getFieldValidationMessage('name', {
        valueMissing: true,
        typeMismatch: false,
        tooShort: false,
      }),
    ).toBe('Enter your name.');
    expect(
      getFieldValidationMessage('subject', {
        valueMissing: true,
        typeMismatch: false,
        tooShort: false,
      }),
    ).toBe('Enter a subject for your message.');
    expect(
      getFieldValidationMessage('message', {
        valueMissing: true,
        typeMismatch: false,
        tooShort: false,
      }),
    ).toBe('Enter your message.');
  });
});
