import Image from 'next/image';
import { SectionHeading } from '@/components/layout/SectionHeading';
import {
  isJournalCover,
  publicationCovers,
  type PublicationCover,
} from '@/data/publication-covers';

const linkClasses =
  'text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40';

interface FeaturedCoverImagesProps {
  covers?: PublicationCover[];
}

export const FeaturedCoverImages = ({ covers = publicationCovers }: FeaturedCoverImagesProps) => {
  if (covers.length === 0) return null;

  return (
    <section
      className="mt-16 border-t border-gray-200 pt-16 dark:border-gray-800"
      aria-labelledby="featured-papers-heading"
    >
      <SectionHeading id="featured-papers-heading" title="Featured papers">
        <p>Selected research from the lab in leading scientific journals.</p>
      </SectionHeading>
      <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {covers.map((cover) => (
          <li key={cover.url}>
            {cover.image && (
              <div className="relative mb-5 aspect-3/4 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900">
                <Image
                  src={cover.image}
                  alt={`${cover.journal} cover, ${cover.issue}`}
                  fill
                  sizes="(min-width: 1280px) 280px, (min-width: 1024px) 23vw, (min-width: 640px) 50vw, 100vw"
                  quality={85}
                  className="object-cover"
                />
              </div>
            )}
            <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white">
              {cover.journal}
            </h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">
              {cover.issue}, {cover.year}
            </p>
            <p className="mt-3">
              <a
                href={cover.url}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClasses}
              >
                {cover.description}
              </a>
            </p>
            {isJournalCover(cover) && (
              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                {cover.coverSource ? (
                  <a
                    href={cover.coverSource}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClasses}
                  >
                    On the journal cover
                  </a>
                ) : (
                  'On the journal cover'
                )}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};
