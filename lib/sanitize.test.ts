import { describe, expect, it } from 'vitest';
import { sanitizeHtml, sanitizeHtmlMinimal } from './sanitize';

describe('sanitizeHtml', () => {
  it('returns empty string for null, undefined, and empty inputs', () => {
    expect(sanitizeHtml(null)).toBe('');
    expect(sanitizeHtml(undefined)).toBe('');
    expect(sanitizeHtml('')).toBe('');
  });

  it('strips scripts, iframes, inline event handlers, and javascript: links', () => {
    const dirty = `
      <p>Hello <strong onclick="alert(1)">world</strong></p>
      <script>alert("xss")</script>
      <iframe src="https://evil.example"></iframe>
      <img src="/images/shark.jpg" onerror="fetch('https://evil.example')" alt="Shark" />
      <a href="javascript:alert(1)">bad link</a>
    `;
    const clean = sanitizeHtml(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('<iframe');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('<strong>world</strong>');
    expect(clean).toContain('<img src="/images/shark.jpg"');
  });

  it('preserves structured prose tags and safe attributes', () => {
    const markdownHtml = `
      <h2>Summary</h2>
      <p class="lead">Read <a href="https://rummerlab.com/research" target="_blank" rel="noopener">our research</a>.</p>
      <blockquote><p>Coral reefs matter.</p></blockquote>
      <ul><li>One</li><li><code>two</code></li></ul>
    `;
    const clean = sanitizeHtml(markdownHtml);
    expect(clean).toContain('<h2>Summary</h2>');
    expect(clean).toContain('href="https://rummerlab.com/research"');
    expect(clean).toContain('target="_blank"');
    expect(clean).toContain('<blockquote>');
    expect(clean).toContain('<code>two</code>');
  });
});

describe('sanitizeHtmlMinimal', () => {
  it('returns empty string for null, undefined, and empty inputs', () => {
    expect(sanitizeHtmlMinimal(null)).toBe('');
    expect(sanitizeHtmlMinimal(undefined)).toBe('');
    expect(sanitizeHtmlMinimal('')).toBe('');
  });

  it('retains only span and p tags with class attributes and strips other tags', () => {
    const input =
      '<p class="bio">Hi <span class="hl">there</span> <a href="https://example.com">link</a><script>x()</script></p>';
    const clean = sanitizeHtmlMinimal(input);
    expect(clean).toBe('<p class="bio">Hi <span class="hl">there</span> link</p>');
  });
});
