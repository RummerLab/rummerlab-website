/**
 * Abstract ready to show. Crossref often sends the word "Abstract" as part of the text,
 * which doubled up under our own heading and opened the page's meta description.
 */
export const getCleanAbstract = (abstract: string): string =>
  abstract
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^abstract(?:[:.]\s*|\s+)(?=[A-Z0-9])/i, '');
