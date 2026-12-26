import { htmlToPlainText } from '@/lib/sanitize';

/** Strip markup from string leaves so stored paper metadata cannot inject HTML. */
const sanitizeJsonLdValue = (value: unknown): unknown => {
  if (typeof value === 'string') {
    return htmlToPlainText(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeJsonLdValue);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, child]) => [
        key,
        sanitizeJsonLdValue(child),
      ]),
    );
  }
  return value;
};

/**
 * Serialize JSON-LD for embedding inside a `<script>` element.
 * Markup is stripped from strings, then HTML-sensitive characters are
 * escaped as \u003c, \u003e and \u0026 so values cannot break out of the script context (js/stored-xss).
 */
export const serializeJsonLd = (data: unknown): string =>
  JSON.stringify(sanitizeJsonLdValue(data))
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
