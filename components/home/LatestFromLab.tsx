import Image from 'next/image';
import Link from 'next/link';
import { ArrowLink } from '@/components/layout/ArrowLink';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { PaperList } from '@/components/publications/PaperList';
import { getFeaturedMedia } from '@/data/media';
import { podcastEpisodes } from '@/lib/post-source';
import { toAbsoluteHttpUrl } from '@/lib/external-url';
import { formatDate } from '@/lib/format-date';
import { getFeaturedPapersPage } from '@/lib/papers';
import { sanitizeSlugForUrl } from '@/lib/utils';

const titleLinkClass =
  'transition-colors hover:text-lagoon-700 dark:hover:text-lagoon-300';
const subheadingClass = 'font-display text-xl font-bold text-gray-900 dark:text-white';

/** Newest papers, podcast episode and press, read from the same data as their own pages. */
export function LatestFromLab() {
  const { papers, total } = getFeaturedPapersPage(4);
  const [episode] = podcastEpisodes.getAll();
  const media = getFeaturedMedia(3, 'rummerlab');

  return (
    <section className="py-24 sm:py-32" aria-labelledby="latest-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="latest-heading" title="Latest from the lab" />

        <div className="grid gap-x-16 gap-y-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          {papers.length > 0 && (
            <div>
              <h3 className={subheadingClass}>New papers</h3>
              <PaperList papers={papers} headingLevel="h4" className="mt-4 mb-6" />
              <ArrowLink href="/publications">All {total} publications</ArrowLink>
            </div>
          )}

          {episode && (
            <div>
              <h3 className={subheadingClass}>On the podcast</h3>
              <Link
                href={`/podcast/${sanitizeSlugForUrl(episode.slug)}`}
                className="group mt-6 block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                {episode.coverImage && (
                  <span className="relative block aspect-square overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900">
                    <Image
                      src={episode.coverImage}
                      alt={episode.coverImageAlt ?? ''}
                      fill
                      quality={85}
                      sizes="(min-width: 1280px) 480px, (min-width: 1024px) 38vw, 100vw"
                      className="object-cover transition-transform duration-1000 ease-out motion-safe:group-hover:scale-[1.03]"
                    />
                  </span>
                )}
                <span className="mt-5 block text-lg leading-snug font-semibold text-gray-900 transition-colors group-hover:text-lagoon-700 dark:text-gray-50 dark:group-hover:text-lagoon-300">
                  {episode.title}
                </span>
                {episode.excerpt && (
                  <span className="mt-2 line-clamp-3 text-muted">{episode.excerpt}</span>
                )}
              </Link>
              <ArrowLink href="/podcast" className="mt-6">
                All episodes
              </ArrowLink>
            </div>
          )}
        </div>

        {media.length > 0 && (
          <div className="mt-20">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h3 className={subheadingClass}>In the media</h3>
              <ArrowLink href="/media">All media coverage</ArrowLink>
            </div>
            <ul className="mt-6 grid gap-8 md:grid-cols-3">
              {media.map((item) => {
                const url = toAbsoluteHttpUrl(item.url);
                return (
                  <li
                    key={`${item.source}-${item.title}`}
                    className="border-t border-gray-200 pt-5 dark:border-gray-800"
                  >
                    <h4 className="text-lg leading-snug font-semibold text-gray-900 dark:text-gray-50">
                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={titleLinkClass}
                        >
                          {item.title}
                          <span className="sr-only"> (opens in new tab)</span>
                        </a>
                      ) : (
                        item.title
                      )}
                    </h4>
                    <p className="mt-2 text-muted">
                      {item.source}, <time dateTime={item.date}>{formatDate(item.date)}</time>
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
