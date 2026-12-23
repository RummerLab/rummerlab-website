import Image from 'next/image';
import Link from 'next/link';
import { FiArrowLeft, FiFileText } from 'react-icons/fi';
import { SiSpotify, SiYoutube } from 'react-icons/si';
import BlogGallery from '@/components/BlogGallery';
import { ButtonLink } from '@/components/layout/ButtonLink';
import { PageShell } from '@/components/layout/PageShell';
import type { BlogPost } from '@/lib/blog';
import { formatDate } from '@/lib/format-date';
import { sanitizeHtml } from '@/lib/sanitize';

interface PostArticleProps {
  post: BlogPost;
  backHref: string;
  backLabel: string;
}

const externalLinkClass =
  'text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300';

/** Page for one blog post or podcast episode. */
export function PostArticle({ post, backHref, backLabel }: PostArticleProps) {
  const actions = [
    { href: post.spotify, label: 'Listen on Spotify', Icon: SiSpotify },
    { href: post.youtube, label: 'Watch on YouTube', Icon: SiYoutube },
    { href: post.paper, label: 'Read Paper', Icon: FiFileText },
  ].filter((action) => Boolean(action.href));

  return (
    <PageShell>
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 font-semibold text-lagoon-700 hover:underline dark:text-lagoon-300"
      >
        <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
        {backLabel}
      </Link>

      <article className="mt-10">
        <header className="grid items-end gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <time className="text-lg text-gray-500 dark:text-gray-400" dateTime={post.date}>
              {formatDate(post.date)}
            </time>
            <h1 className="mt-4 text-4xl font-bold text-gray-900 lg:text-5xl lg:leading-[1.08] dark:text-white">
              {post.title}
            </h1>

            {(post.journal || post.doi || post.podcast) && (
              <ul className="mt-6 space-y-1.5 text-muted">
                {post.journal && (
                  <li>
                    Published in:{' '}
                    {post.journalUrl ? (
                      <a
                        href={post.journalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={externalLinkClass}
                      >
                        {post.journal}
                      </a>
                    ) : (
                      post.journal
                    )}
                  </li>
                )}
                {post.doi && (
                  <li>
                    DOI:{' '}
                    <a
                      href={`https://doi.org/${post.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={externalLinkClass}
                    >
                      {post.doi}
                    </a>
                  </li>
                )}
                {post.podcast && <li>Featured on: {post.podcast}</li>}
              </ul>
            )}

            {actions.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3">
                {actions.map(({ href, label, Icon }, index) => (
                  <ButtonLink
                    key={label}
                    href={href as string}
                    variant={index === 0 ? 'primary' : 'secondary'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {label}
                  </ButtonLink>
                ))}
              </div>
            )}
          </div>

          {post.coverImage && (
            // Covers are square or portrait artwork with lettering, so they are never cropped.
            <Image
              src={post.coverImage}
              alt={post.coverImageAlt || post.title}
              width={1200}
              height={1200}
              quality={85}
              preload
              sizes="(min-width: 1280px) 480px, (min-width: 1024px) 40vw, 100vw"
              className="h-auto w-full rounded-xl"
            />
          )}
        </header>

        <div
          className="prose prose-lg mt-14 max-w-[68ch] dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.htmlContent) }}
        />

        {post.gallery && post.gallery.length > 0 && <BlogGallery images={post.gallery} />}
      </article>
    </PageShell>
  );
}
