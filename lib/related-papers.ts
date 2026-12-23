import { getPaperDisplayName, type Paper } from '@/lib/paper-shared';

export type ResearchTopic =
  | 'environmental-stressors'
  | 'climate-change'
  | 'conservation'
  | 'in-vivo-protocols'
  | 'future-environments';

const TOPIC_TITLE_PATTERNS: Record<ResearchTopic, RegExp> = {
  'environmental-stressors':
    /\bstress(?:or|ors|ed)?\b|hypoxi|\bmetabolic\b|\btemperatures?\b|decompression|\bexercise\b/i,
  'climate-change': /climate change|\bwarming\b|acidification|\bco2\b|\bthermal\b|heat ?waves?/i,
  conservation: /\bconservation\b|\bfisher(?:y|ies)\b|\bmanagement\b|\bpolicy\b|\bnurser(?:y|ies)\b/i,
  'in-vivo-protocols':
    /\bmethods?\b|\btechniques?\b|\bprotocols?\b|\bprocedure\b|non-?lethal|photo identification/i,
  'future-environments':
    /transgeneration|\bacclimation\b|end-of-century|\bfuture\b|developmental|early life|embryo/i,
};

const plainTitle = (paper: Paper): string =>
  (paper.title ?? getPaperDisplayName(paper))
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Newest papers whose title names the topic. Keeps the order of `papers`; drops repeats. */
export const getPapersForTopic = (
  papers: Paper[],
  topic: ResearchTopic,
  limit = 5,
): Paper[] => {
  const seen = new Set<string>();

  return papers
    .filter((paper) => {
      const title = plainTitle(paper);
      const key = title.toLowerCase();
      if (seen.has(key) || !TOPIC_TITLE_PATTERNS[topic].test(title)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
};
