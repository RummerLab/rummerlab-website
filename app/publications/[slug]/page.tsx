import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { FiArrowLeft, FiArrowUpRight } from 'react-icons/fi';
import { buttonClasses } from '@/components/layout/ButtonLink';
import { PageShell } from '@/components/layout/PageShell';
import { PaperMetrics } from '@/components/publications/PaperMetrics';
import { JsonLd } from '@/components/seo/JsonLd';
import { getPaperMetrics, resolvePaperMetrics } from '@/lib/paper-metrics';
import {
  getPaperDisplayName,
  getPaperDetailPath,
  getPaperDoiUrl,
  getPaperScholarUrl,
  getPaperSlug,
  getSafePaperPdfHref,
  PAPERS_ORIGIN,
} from '@/lib/paper-shared';
import { getPaperBySlug, getPapers } from '@/lib/papers';
import { buildScholarlyArticleSchema } from '@/lib/schema/publications';
import { getCleanAbstract } from '@/lib/paper-abstract';
import { getPaperPlainTitle, sanitizePaperTitleHtml } from '@/lib/paper-title';

interface PublicationDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 86400;

export async function generateStaticParams() {
  return getPapers().map((paper) => ({
    slug: getPaperSlug(paper.filename),
  }));
}

export async function generateMetadata({
  params,
}: PublicationDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const paper = getPaperBySlug(slug);
  if (!paper) {
    return { title: 'Publication Not Found | RummerLab' };
  }

  const plainTitle = getPaperPlainTitle(getPaperDisplayName(paper));
  const title = `${plainTitle} | RummerLab`;
  const description =
    (paper.abstract && getCleanAbstract(paper.abstract).slice(0, 160)) ??
    `${plainTitle} — ${paper.journal ?? paper.book ?? 'RummerLab publication'}.`;
  const url = `${PAPERS_ORIGIN}${getPaperDetailPath(paper.filename)}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'RummerLab',
      type: 'article',
      locale: 'en_US',
      publishedTime: paper.published ?? (paper.year ? `${paper.year}-01-01` : undefined),
      authors: paper.authors,
    },
    twitter: {
      card: 'summary',
      title,
      description,
      site: '@rummerlab',
      creator: '@rummerlab',
    },
    other: paper.doi
      ? {
          citation_doi: paper.doi.replace(/^https?:\/\/doi\.org\//i, ''),
        }
      : undefined,
  };
}

const formatAuthors = (authors: string[] | undefined): string => {
  if (!authors?.length) return 'Unknown authors';
  return authors.join(', ');
};

export default async function PublicationDetailPage({ params }: PublicationDetailPageProps) {
  const { slug } = await params;
  const paper = getPaperBySlug(slug);
  if (!paper) notFound();

  const metricsRecord = paper.doi
    ? { [paper.doi.trim()]: await getPaperMetrics(paper.doi) }
    : {};
  const metrics = resolvePaperMetrics(
    metricsRecord,
    paper.doi,
    paper.scholar_citations ?? 0,
  );

  const titleHtml = sanitizePaperTitleHtml(paper.title ?? paper.name);
  const pdfHref = getSafePaperPdfHref(paper.url);
  const doiHref = paper.doi ? getPaperDoiUrl(paper.doi) : null;
  const scholarUrl = paper.scholar_pub_id ? getPaperScholarUrl(paper.scholar_pub_id) : null;
  const venue = paper.journal ?? paper.book;
  const citationDetails = [
    paper.volume && `Vol. ${paper.volume}`,
    paper.pages && `pp. ${paper.pages}`,
    paper.year,
  ]
    .filter(Boolean)
    .join(', ');
  const actions = [
    { label: 'Read the PDF', href: pdfHref },
    { label: 'DOI', href: doiHref },
    { label: 'Google Scholar', href: scholarUrl },
  ].filter((action): action is { label: string; href: string } => Boolean(action.href));

  const jsonLd = buildScholarlyArticleSchema(paper, metrics);

  return (
    <PageShell narrow>
      <JsonLd data={jsonLd} />
      <Link
        href="/publications"
        className="inline-flex items-center gap-2 font-semibold text-lagoon-700 hover:underline dark:text-lagoon-300"
      >
        <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
        All publications
      </Link>

      <article className="mt-10">
        <header>
          <h1
            className="text-3xl leading-tight font-bold text-gray-900 sm:text-4xl sm:leading-tight dark:text-white"
            dangerouslySetInnerHTML={{ __html: titleHtml }}
          />
          <p className="mt-6 text-lg text-muted">{formatAuthors(paper.authors)}</p>
          <p className="mt-2 text-lg text-muted">
            {venue && <cite className="font-semibold text-gray-900 dark:text-white">{venue}</cite>}
            {venue && citationDetails && ', '}
            {citationDetails}
          </p>
          <PaperMetrics metrics={metrics} className="mt-5 text-base" />

          <div className="mt-8 flex flex-wrap gap-3">
            {actions.map((action, index) => (
              <a
                key={action.label}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses(index === 0 ? 'primary' : 'secondary')}
              >
                {action.label}
                <FiArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </header>

        {paper.abstract ? (
          <section className="mt-14 border-t border-gray-200 pt-10 dark:border-gray-800">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Abstract</h2>
            <p className="mt-4 max-w-[70ch] text-lg leading-relaxed text-gray-700 dark:text-gray-200">
              {getCleanAbstract(paper.abstract)}
            </p>
          </section>
        ) : null}
      </article>
    </PageShell>
  );
}
