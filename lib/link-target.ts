/**
 * True for outside URLs and for files such as PDFs. These need a plain `<a>`: Next's
 * `<Link>` would try to prefetch them as pages, which 404s for files under /public.
 */
export const needsPlainAnchor = (href: string): boolean =>
  /^(?:https?:|mailto:)/i.test(href) || /\.(?:pdf|zip)(?:[?#]|$)/i.test(href);
