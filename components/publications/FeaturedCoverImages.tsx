import Image from 'next/image';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { publicationCovers } from '@/data/publication-covers';

export const FeaturedCoverImages = () => {
  if (publicationCovers.length === 0) return null;

  return (
    <section
      className="mt-16 border-t border-gray-200 pt-16 dark:border-gray-800"
      aria-labelledby="featured-covers-heading"
    >
      <SectionHeading id="featured-covers-heading" title="Featured Cover Images">
        <p>Research from the lab has been featured in leading scientific journals.</p>
      </SectionHeading>
      <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {publicationCovers.map((cover) => (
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
                className="text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40"
              >
                {cover.description}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
};
