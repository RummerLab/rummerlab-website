import type { Metadata } from 'next';
import Link from 'next/link';
import { DEFAULT_SCHOLAR_ID, fetchNewsPage } from '@/lib/news';
import { MediaCoverageList } from './MediaCoverageList';
import { PageShell } from '@/components/layout/PageShell';
import { PageHeader } from '@/components/layout/PageHeader';

export const metadata: Metadata = {
  title: 'Media | RummerLab',
  description:
    "Media appearances, interviews, and news coverage featuring Dr. Jodie Rummer's research and expertise in marine biology and conservation.",
  alternates: { canonical: '/media' },
};

export default function MediaPage() {
  const page = fetchNewsPage({ scholarId: DEFAULT_SCHOLAR_ID, limit: 100, offset: 0 });

  return (
    <PageShell>
      <PageHeader
        title="Media Coverage"
        subtitle="Featured interviews, news coverage, and public engagement in marine science and conservation."
      >
        <p className="text-muted">
          Journalists: logos are in our{' '}
          <Link
            href="/media-kit"
            className="text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40"
          >
            media kit
          </Link>
          .
        </p>
      </PageHeader>

      <MediaCoverageList
        initialItems={page.media}
        initialTotal={page.total}
        initialLimit={page.limit}
        initialOffset={page.offset}
      />
    </PageShell>
  );
}
