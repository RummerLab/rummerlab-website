export interface PublicationCover {
  journal: string;
  issue: string;
  /** Title of the paper, exactly as in `data/papers.json`. */
  description: string;
  year: number;
  url: string;
  /** Public page showing that this paper was on the issue's cover. */
  coverSource?: string;
  /** Optional local cover image under /public. */
  image?: string;
}

/** The page may only call an entry a cover if this is true. */
export const isJournalCover = ({ coverSource, image }: PublicationCover): boolean =>
  Boolean(coverSource || image);

/**
 * Featured papers. Set `coverSource` once a public page shows the paper was on
 * the issue's cover, or `image` (under public/images/covers/) once the lab
 * supplies cover artwork it may publish. Appearing in an issue is not enough.
 */
export const publicationCovers: PublicationCover[] = [
  {
    journal: 'Science',
    issue: 'Vol 340, Issue 6138',
    description:
      'Root Effect Hemoglobin May Have Evolved to Enhance General Tissue Oxygen Delivery',
    year: 2013,
    url: 'https://doi.org/10.1126/science.1233692',
  },
  {
    journal: 'Nature Climate Change',
    issue: 'Vol 4',
    description:
      'Behavioural impairment in reef fishes caused by ocean acidification at CO₂ seeps',
    year: 2014,
    url: 'https://doi.org/10.1038/nclimate2195',
  },
  {
    journal: 'Nature Ecology & Evolution',
    issue: 'Vol 1',
    description:
      'Oil exposure disrupts early life-history stages of coral reef fishes via behavioural impairments',
    year: 2017,
    url: 'https://doi.org/10.1038/s41559-017-0232-5',
  },
  {
    journal: 'Global Change Biology',
    issue: 'Vol 20, Issue 4',
    description:
      'Life on the edge: thermal optima for aerobic scope of equatorial reef fishes are close to current day temperatures',
    year: 2014,
    url: 'https://doi.org/10.1111/gcb.12455',
  },
];
