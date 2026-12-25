import { SectionHeading } from '@/components/layout/SectionHeading';
import { featuredPapers } from '@/data/featured-papers';

export const FeaturedPapers = () => (
  <section
    className="mt-16 border-t border-gray-200 pt-16 dark:border-gray-800"
    aria-labelledby="featured-papers-heading"
  >
    <SectionHeading id="featured-papers-heading" title="Featured papers">
      <p>Selected research from the lab in leading scientific journals.</p>
    </SectionHeading>
    <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {featuredPapers.map(({ journal, issue, title, year, url }) => (
        <li key={url}>
          <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white">
            {journal}
          </h3>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            {issue}, {year}
          </p>
          <p className="mt-3">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40"
            >
              {title}
            </a>
          </p>
        </li>
      ))}
    </ul>
  </section>
);
