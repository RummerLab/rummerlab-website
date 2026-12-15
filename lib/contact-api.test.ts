import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import {
  createRateLimiter,
  escapeHtml,
  stripHeaderBreaks,
  validateContactSubmission,
} from './contact-api';
import { proxy } from '@/proxy';

describe('validateContactSubmission', () => {
  it('accepts valid trimmed input', () => {
    const result = validateContactSubmission({
      name: '  Jane Doe ',
      email: ' jane@example.com ',
      subject: ' Collaboration inquiry ',
      message: 'Hello RummerLab team!',
      website: '',
    });
    expect(result).toEqual({
      ok: true,
      data: {
        name: 'Jane Doe',
        email: 'jane@example.com',
        subject: 'Collaboration inquiry',
        message: 'Hello RummerLab team!',
      },
    });
  });

  it('flags filled honeypot submissions silently', () => {
    const result = validateContactSubmission({
      name: 'Bot',
      email: 'bot@example.com',
      subject: 'Spam',
      message: 'Click here',
      website: 'https://spam.example',
    });
    expect(result).toEqual({
      ok: false,
      error: 'honeypot',
      isHoneypot: true,
    });
  });

  it('rejects non-object bodies, missing fields, invalid emails, and CR/LF header injection', () => {
    expect(validateContactSubmission(null).ok).toBe(false);
    expect(validateContactSubmission([]).ok).toBe(false);
    expect(
      validateContactSubmission({
        name: '',
        email: 'jane@example.com',
        subject: 'Hi',
        message: 'Body',
      }).ok,
    ).toBe(false);
    expect(
      validateContactSubmission({
        name: 'Jane',
        email: 'not-an-email',
        subject: 'Hi',
        message: 'Body',
      }).ok,
    ).toBe(false);
    expect(
      validateContactSubmission({
        name: 'Jane',
        email: 'jane@example.com\r\nBcc: evil@example.com',
        subject: 'Hi',
        message: 'Body',
      }).ok,
    ).toBe(false);
    expect(
      validateContactSubmission({
        name: 'Jane',
        email: 'jane@example.com',
        subject: 'Hi\nBcc: evil@example.com',
        message: 'Body',
      }).ok,
    ).toBe(false);
    expect(
      validateContactSubmission({
        name: 'Jane',
        email: 'jane@example.com',
        subject: 'Hi',
        message: 'a'.repeat(5001),
      }).ok,
    ).toBe(false);
  });
});

describe('escapeHtml and stripHeaderBreaks', () => {
  it('escapes HTML special characters', () => {
    expect(escapeHtml(`<script>"alert('x/y')" &</script>`)).toBe(
      '&lt;script&gt;&quot;alert(&#x27;x&#x2F;y&#x27;)&quot; &amp;&lt;&#x2F;script&gt;',
    );
  });

  it('collapses CR and LF characters to spaces', () => {
    expect(stripHeaderBreaks("Hello\r\nBcc: test\nworld")).toBe('Hello Bcc: test world');
  });
});

describe('createRateLimiter', () => {
  it('enforces max requests inside the window and resets once expired', () => {
    const limiter = createRateLimiter(2, 1000);
    expect(limiter.check('1.2.3.4', 100)).toBe(true);
    expect(limiter.check('1.2.3.4', 200)).toBe(true);
    expect(limiter.check('1.2.3.4', 300)).toBe(false);
    expect(limiter.check('5.6.7.8', 300)).toBe(true);
    expect(limiter.check('1.2.3.4', 1200)).toBe(true);
  });
});

describe('proxy /api/contact CORS', () => {
  it('allows trusted origins on /api/contact preflight and POST, blocks untrusted origins', () => {
    const allowedReq = new NextRequest('https://rummerlab.com/api/contact', {
      method: 'OPTIONS',
      headers: { Origin: 'https://rummerlab.com' },
    });
    const allowedRes = proxy(allowedReq);
    expect(allowedRes.status).toBe(204);
    expect(allowedRes.headers.get('Access-Control-Allow-Origin')).toBe('https://rummerlab.com');
    expect(allowedRes.headers.get('Access-Control-Allow-Methods')).toBe('POST, OPTIONS');

    const untrustedReq = new NextRequest('https://rummerlab.com/api/contact', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    });
    const untrustedRes = proxy(untrustedReq);
    expect(untrustedRes.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(untrustedRes.headers.get('Cache-Control')).toBe('no-store');
  });
});
