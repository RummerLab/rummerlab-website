export interface ContactSubmission {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactValidationResult =
  | { ok: true; data: ContactSubmission }
  | { ok: false; error: string; isHoneypot?: boolean };

const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_SUBJECT_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 5000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Replace CR/LF sequences with single spaces to prevent mail header injection. */
export function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/** Escape HTML special characters for safe inclusion in HTML email templates. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function hasHeaderBreak(value: string): boolean {
  return /[\r\n]/.test(value);
}

/** Validate and normalize an incoming contact form submission payload. */
export function validateContactSubmission(payload: unknown): ContactValidationResult {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, error: 'Invalid request body' };
  }

  const record = payload as Record<string, unknown>;
  const website = asTrimmedString(record.website);
  if (website.length > 0) {
    return { ok: false, error: 'honeypot', isHoneypot: true };
  }

  const name = asTrimmedString(record.name);
  const email = asTrimmedString(record.email);
  const subject = asTrimmedString(record.subject);
  const message = asTrimmedString(record.message);

  if (!name || name.length > MAX_NAME_LENGTH) {
    return {
      ok: false,
      error: `Name is required and must be ${MAX_NAME_LENGTH} characters or fewer`,
    };
  }

  if (
    !email ||
    email.length > MAX_EMAIL_LENGTH ||
    hasHeaderBreak(email) ||
    !EMAIL_PATTERN.test(email)
  ) {
    return { ok: false, error: 'Please provide a valid email address' };
  }

  if (!subject || subject.length > MAX_SUBJECT_LENGTH || hasHeaderBreak(subject)) {
    return {
      ok: false,
      error: `Subject is required and must be ${MAX_SUBJECT_LENGTH} characters or fewer without line breaks`,
    };
  }

  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Message is required and must be ${MAX_MESSAGE_LENGTH} characters or fewer`,
    };
  }

  return {
    ok: true,
    data: { name, email, subject, message },
  };
}

export interface RateLimiter {
  check: (key: string, now?: number) => boolean;
}

/** Simple sliding-window in-memory rate limiter with bounded bucket pruning. */
export function createRateLimiter(maxRequests: number, windowMs: number): RateLimiter {
  const buckets = new Map<string, number[]>();

  const prune = (now: number) => {
    for (const [entryKey, timestamps] of buckets.entries()) {
      const active = timestamps.filter((ts) => now - ts < windowMs);
      if (active.length === 0) {
        buckets.delete(entryKey);
      } else {
        buckets.set(entryKey, active);
      }
    }
  };

  return {
    check(key: string, now = Date.now()): boolean {
      if (buckets.size > 1000) {
        prune(now);
      }
      const existing = buckets.get(key) ?? [];
      const active = existing.filter((ts) => now - ts < windowMs);
      if (active.length >= maxRequests) {
        buckets.set(key, active);
        return false;
      }
      active.push(now);
      buckets.set(key, active);
      return true;
    },
  };
}
