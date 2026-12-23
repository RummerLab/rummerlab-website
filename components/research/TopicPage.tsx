import Image from 'next/image';
import { type ReactNode } from 'react';
import { ArrowLink } from '@/components/layout/ArrowLink';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';
import { PhotoFigure } from '@/components/layout/PhotoFigure';
import { PaperList } from '@/components/publications/PaperList';
import { RESEARCH_TOPICS } from '@/data/research-themes';
import { getPhotoCredit } from '@/lib/photo-credit';
import { getPapers } from '@/lib/papers';
import { getPapersForTopic, type ResearchTopic } from '@/lib/related-papers';

interface TopicPhoto {
  src: string;
  alt: string;
  className?: string;
}

interface TopicHighlight {
  title: string;
  text: string;
  photo: TopicPhoto;
}

interface TopicPageProps {
  topic: ResearchTopic;
  title: string;
  subtitle: string;
  photo: TopicPhoto;
  highlightsTitle: string;
  highlights: TopicHighlight[];
  impact: TopicHighlight;
  /** Page copy: a run of TopicSection. */
  children: ReactNode;
}

interface TopicSectionProps {
  title?: string;
  photo?: TopicPhoto;
  children: ReactNode;
}

export function TopicSection({ title, photo, children }: TopicSectionProps) {
  return (
    <section className="space-y-8 not-first:mt-16">
      <div className="prose prose-lg max-w-[68ch] dark:prose-invert prose-headings:text-gray-900 dark:prose-headings:text-white">
        {title && <h2>{title}</h2>}
        {children}
      </div>
      {photo && (
        <PhotoFigure
          src={photo.src}
          alt={photo.alt}
          imageClassName={photo.className}
          sizes="(min-width: 1280px) 740px, (min-width: 1024px) 60vw, 100vw"
        />
      )}
    </section>
  );
}

/** Shared layout for the research theme pages. */
export function TopicPage({
  topic,
  title,
  subtitle,
  photo,
  highlightsTitle,
  highlights,
  impact,
  children,
}: TopicPageProps) {
  const papers = getPapersForTopic(getPapers(), topic);
  const otherTopics = RESEARCH_TOPICS.filter((item) => item.href !== `/${topic}`);

  return (
    <PageShell>
      <PageHeader title={title} subtitle={subtitle} photo={photo} />

      <div className="grid gap-x-16 gap-y-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
        <div>{children}</div>

        <aside className="space-y-14">
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{highlightsTitle}</h2>
            <ul className="mt-5 space-y-6">
              {highlights.map((highlight) => (
                <li key={highlight.title} className="flex items-center gap-5">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-900">
                    <Image
                      src={highlight.photo.src}
                      alt={highlight.photo.alt}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-50">
                      {highlight.title}
                    </h3>
                    <p className="mt-1 text-muted">{highlight.text}</p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {getPhotoCredit(highlight.photo.src)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{impact.title}</h2>
            <PhotoFigure
              className="mt-5"
              src={impact.photo.src}
              alt={impact.photo.alt}
              imageClassName={impact.photo.className}
              sizes="(min-width: 1280px) 440px, (min-width: 1024px) 35vw, 100vw"
            />
            <p className="mt-4 text-muted">{impact.text}</p>
          </section>
        </aside>
      </div>

      {papers.length > 0 && (
        <section className="mt-24 grid gap-x-16 gap-y-6 border-t border-gray-200 pt-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)] dark:border-gray-800">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Related papers</h2>
            <ArrowLink href="/publications" className="mt-4">
              All publications
            </ArrowLink>
          </div>
          <PaperList papers={papers} className="-mt-5" />
        </section>
      )}

      <nav
        aria-label="Other research areas"
        className="mt-16 border-t border-gray-200 pt-10 dark:border-gray-800"
      >
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Other research areas</h2>
        <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
          {otherTopics.map((item) => (
            <li key={item.href}>
              <ArrowLink href={item.href}>{item.title}</ArrowLink>
            </li>
          ))}
        </ul>
      </nav>
    </PageShell>
  );
}
