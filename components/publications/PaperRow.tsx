import Link from 'next/link';
import { PaperMetrics } from '@/components/publications/PaperMetrics';
import type { PaperMetrics as PaperMetricsData } from '@/lib/paper-metrics';
import {
  getPaperDetailPath,
  getPaperDoiUrl,
  getPaperScholarUrl,
  getSafePaperPdfHref,
  type Paper,
} from '@/lib/paper-shared';
import { sanitizePaperTitleHtml } from '@/lib/paper-title';

interface PaperRowProps {
  paper: Paper;
  metrics?: PaperMetricsData | null;
}

const formatAuthors = (authors: string[]): string => {
  if (authors.length === 0) return 'Unknown authors';
  if (authors.length <= 4) return authors.join(', ');

  const matchesRummer = (name: string) => /rummer/i.test(name);
  const rummerIndex = authors.findIndex(matchesRummer);
  const keep = new Set<number>([0, authors.length - 1]);
  if (rummerIndex > 0) keep.add(rummerIndex);

  const first = authors.slice(0, 2);
  const rest = [...keep]
    .filter((index) => index >= 2)
    .sort((a, b) => a - b)
    .map((index) => authors[index])
    .filter((name) => !first.includes(name));

  if (rest.length === 0) return `${first.join(', ')}, et al.`;
  return `${first.join(', ')}, … ${rest.join(', ')}`;
};

/** One publication in a list: title, authors, venue, then links and metrics. */
export const PaperRow = ({ paper, metrics = null }: PaperRowProps) => {
  const venue = paper.journal || paper.book;
  const details = [paper.volume, paper.pages, paper.year].filter(Boolean).join(', ');
  const links = [
    { label: 'DOI', href: paper.doi ? getPaperDoiUrl(paper.doi) : null },
    { label: 'PDF', href: getSafePaperPdfHref(paper.url) },
    {
      label: 'Scholar',
      href: paper.scholar_pub_id ? getPaperScholarUrl(paper.scholar_pub_id) : null,
    },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <article>
      <h3 className="text-lg leading-snug font-semibold text-gray-900 sm:text-xl sm:leading-snug dark:text-gray-50">
        <Link
          href={getPaperDetailPath(paper.filename)}
          className="transition-colors hover:text-lagoon-700 dark:hover:text-lagoon-300"
          dangerouslySetInnerHTML={{ __html: sanitizePaperTitleHtml(paper.title ?? paper.name) }}
        />
      </h3>
      <p className="mt-2 text-muted">{formatAuthors(paper.authors ?? [])}</p>
      <p className="mt-1 text-muted">
        {venue && <cite>{venue}</cite>}
        {venue && details && ', '}
        {details}
      </p>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-8 gap-y-2">
        <ul className="flex flex-wrap gap-x-5">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 font-semibold text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40"
              >
                {link.label}
                <span className="sr-only"> for {paper.name} (opens in new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <PaperMetrics metrics={metrics} />
      </div>
    </article>
  );
};
