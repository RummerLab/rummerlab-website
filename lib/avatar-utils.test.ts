import { describe, expect, it } from 'vitest';
import { cleanName, isAllowedAvatarImageUrl, validateScholarId } from './avatar-utils';

describe('cleanName', () => {
  it('removes common academic titles cleanly', () => {
    expect(cleanName('Prof. Jodie Rummer')).toBe('Jodie Rummer');
    expect(cleanName('Dr Jane Doe')).toBe('Jane Doe');
    expect(cleanName('Professor Alex Smith')).toBe('Alex Smith');
    expect(cleanName('Jodie Rummer')).toBe('Jodie Rummer');
  });
});

describe('validateScholarId', () => {
  it('accepts alphanumeric scholar IDs and rejects invalid values', () => {
    expect(validateScholarId('ynWS968AAAAJ')).toBe('ynWS968AAAAJ');
    expect(validateScholarId('user_1-A')).toBe('user_1-A');
    expect(validateScholarId(null)).toBeNull();
    expect(validateScholarId('../etc/passwd')).toBeNull();
    expect(validateScholarId('id with spaces')).toBeNull();
  });
});

describe('isAllowedAvatarImageUrl', () => {
  it('allows HTTPS URLs on trusted avatar hosts', () => {
    expect(
      isAllowedAvatarImageUrl(
        'https://scholar.googleusercontent.com/citations?view_op=medium_photo&user=ynWS968AAAAJ',
      ),
    ).toBe(
      'https://scholar.googleusercontent.com/citations?view_op=medium_photo&user=ynWS968AAAAJ',
    );
    expect(
      isAllowedAvatarImageUrl('https://secure.gravatar.com/avatar/abc?s=256'),
    ).toBe('https://secure.gravatar.com/avatar/abc?s=256');
  });

  it('rejects non-HTTPS, path traversal, loopback/IP addresses, and untrusted hosts', () => {
    expect(isAllowedAvatarImageUrl('http://scholar.google.com/avatar.png')).toBeNull();
    expect(isAllowedAvatarImageUrl('https://127.0.0.1/avatar.png')).toBeNull();
    expect(isAllowedAvatarImageUrl('https://169.254.169.254/latest/meta-data')).toBeNull();
    expect(isAllowedAvatarImageUrl('https://localhost/avatar.png')).toBeNull();
    expect(isAllowedAvatarImageUrl('https://evil.example/avatar.png')).toBeNull();
    expect(
      isAllowedAvatarImageUrl('https://scholar.google.com/../secret'),
    ).toBeNull();
    expect(
      isAllowedAvatarImageUrl('https://scholar.google.com/%2e%2e/secret'),
    ).toBeNull();
  });
});
