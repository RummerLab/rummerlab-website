export interface FeaturedPaper {
  journal: string;
  issue: string;
  /** Exactly as in `data/papers.json`. */
  title: string;
  year: number;
  url: string;
}

/** Papers picked out at the foot of /publications. Not a claim that they were journal covers. */
export const featuredPapers: FeaturedPaper[] = [
  {
    journal: 'Science',
    issue: 'Vol 340, Issue 6138',
    title:
      'Root Effect Hemoglobin May Have Evolved to Enhance General Tissue Oxygen Delivery',
    year: 2013,
    url: 'https://doi.org/10.1126/science.1233692',
  },
  {
    journal: 'Nature Climate Change',
    issue: 'Vol 4',
    title:
      'Behavioural impairment in reef fishes caused by ocean acidification at CO₂ seeps',
    year: 2014,
    url: 'https://doi.org/10.1038/nclimate2195',
  },
  {
    journal: 'Nature Ecology & Evolution',
    issue: 'Vol 1',
    title:
      'Oil exposure disrupts early life-history stages of coral reef fishes via behavioural impairments',
    year: 2017,
    url: 'https://doi.org/10.1038/s41559-017-0232-5',
  },
  {
    journal: 'Global Change Biology',
    issue: 'Vol 20, Issue 4',
    title:
      'Life on the edge: thermal optima for aerobic scope of equatorial reef fishes are close to current day temperatures',
    year: 2014,
    url: 'https://doi.org/10.1111/gcb.12455',
  },
];
