import { SectionHeading } from '@/components/layout/SectionHeading';
import { PaperRow } from '@/components/publications/PaperRow';
import type { Paper } from '@/lib/paper-shared';

interface OtherPublicationsProps {
  papers: Paper[];
}

export const OtherPublications = ({ papers }: OtherPublicationsProps) => {
  if (papers.length === 0) return null;

  return (
    <section
      className="mt-10 border-t border-gray-200 pt-16 dark:border-gray-800"
      aria-labelledby="other-publications-heading"
    >
      <SectionHeading id="other-publications-heading" title="Other Publications" className="mb-6">
        <p>Book chapters, encyclopedia entries, and other invited contributions.</p>
      </SectionHeading>
      <ul className="divide-y divide-gray-200 dark:divide-gray-800">
        {papers.map((paper) => (
          <li key={paper.filename} className="py-7">
            <PaperRow paper={paper} />
          </li>
        ))}
      </ul>
    </section>
  );
};
