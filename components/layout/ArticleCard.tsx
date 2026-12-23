import Image from 'next/image';
import Link from 'next/link';
import { ArrowLink } from '@/components/layout/ArrowLink';
import { formatDate } from '@/lib/format-date';

interface ArticleCardLink {
  href: string;
  label: string;
}

interface ArticleCardProps {
  title: string;
  href: string;
  date: string;
  excerpt?: string;
  coverImage?: string;
  coverImageAlt?: string;
  /** Outside links, such as the paper or the episode on Spotify. */
  extraLinks?: ArticleCardLink[];
  preload?: boolean;
}

/** One post or episode in a listing. Use inside a divided list. */
export function ArticleCard({
  title,
  href,
  date,
  excerpt,
  coverImage,
  coverImageAlt,
  extraLinks = [],
  preload = false,
}: ArticleCardProps) {
  return (
    <article className="group relative grid items-center gap-6 py-10 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] lg:py-12">
      <div className="overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900">
        {coverImage && (
          // Covers carry lettering and are square or portrait, so keep their own ratio.
          <Image
            src={coverImage}
            alt={coverImageAlt ?? ''}
            width={576}
            height={576}
            quality={85}
            preload={preload}
            sizes="(min-width: 1024px) 288px, (min-width: 640px) 208px, 100vw"
            className="h-auto w-full transition-transform duration-1000 ease-out motion-safe:group-hover:scale-[1.03]"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-col items-start justify-center">
        <time className="text-gray-500 dark:text-gray-400" dateTime={date}>
          {formatDate(date)}
        </time>
        <h2 className="mt-2 text-2xl font-bold text-gray-900 lg:text-3xl dark:text-white">
          {/* The title link covers the whole row; other links sit above it. */}
          <Link
            href={href}
            className="transition-colors group-hover:text-lagoon-700 after:absolute after:inset-0 dark:group-hover:text-lagoon-300"
          >
            {title}
          </Link>
        </h2>
        {excerpt && <p className="mt-4 max-w-[65ch] text-lg text-muted">{excerpt}</p>}
        {extraLinks.length > 0 && (
          <div className="relative mt-6 flex flex-wrap gap-x-7 gap-y-3">
            {extraLinks.map((link) => (
              <ArrowLink key={link.href} href={link.href}>
                {link.label}
              </ArrowLink>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
