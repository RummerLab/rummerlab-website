/**
 * Abstract ready to show. Crossref often sends the word "Abstract" as part of the text,
 * sometimes glued to the first word. The label rule is matched by
 * scripts/extract-paper-metadata.py, so stored abstracts should already be clean; this
 * also guards the page against a hand-added one and tidies line breaks.
 */
export const getCleanAbstract = (abstract: string): string =>
  abstract
    .trim()
    .replace(/^(?:Abstract|ABSTRACT)(?:(?:[:.]\s*|\s+)(?=[A-Z0-9])|(?=[A-Z][a-z]|A\s))/, '')
    .replace(/\s+/g, ' ');
