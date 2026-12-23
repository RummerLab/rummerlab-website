import Link from 'next/link';
import { sanitizePaperTitleHtml } from '@/lib/paper-title';
import { getPaperDetailPath, getPaperDisplayName, type Paper } from '@/lib/paper-shared';
import { cn } from '@/lib/utils';

interface PaperListProps {
  papers: Paper[];
  headingLevel?: 'h3' | 'h4';
  className?: string;
}

/** Compact list of papers: title linked to its page, then venue and year. */
export function PaperList({ papers, headingLevel: Heading = 'h3', className }: PaperListProps) {
  return (
    <ol className={cn('divide-y divide-gray-200 dark:divide-gray-800', className)}>
      {papers.map((paper) => {
        const venue = paper.journal ?? paper.book;
        return (
          <li key={paper.filename} className="py-5">
            <Heading className="text-lg leading-snug font-semibold text-gray-900 dark:text-gray-50">
              <Link
                href={getPaperDetailPath(paper.filename)}
                className="transition-colors hover:text-lagoon-700 dark:hover:text-lagoon-300"
                dangerouslySetInnerHTML={{
                  __html: sanitizePaperTitleHtml(paper.title ?? getPaperDisplayName(paper)),
                }}
              />
            </Heading>
            <p className="mt-1.5 text-muted">
              {venue && <cite>{venue}</cite>}
              {venue && paper.year ? ', ' : null}
              {paper.year}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
