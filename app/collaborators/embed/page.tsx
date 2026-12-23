import type { Metadata } from 'next';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';
import {
  BROCK_BERGESETH_SCHOLAR_ID,
  DEFAULT_SCHOLAR_ID,
} from '@/lib/news';
import { fetchCoAuthors, keepLastPage } from '@/lib/scholarly';
import { CoAuthor } from '@/types/scholarly';

export const metadata: Metadata = {
  title: 'Embedding your Google Scholar Profile on your website',
  description:
    'A guide for collaborators of Dr. Jodie Rummer on how to embed their Google Scholar profile onto their website.',
};

export const revalidate = 86400;

const JODIE_SCHOLAR_ID = DEFAULT_SCHOLAR_ID;
const STATIC_COAUTHORS_FALLBACK = [`${BROCK_BERGESETH_SCHOLAR_ID} - Brock Bergseth`];

export default async function Embed() {
  const coAuthors = await keepLastPage<CoAuthor[]>(
    () => fetchCoAuthors(JODIE_SCHOLAR_ID),
    [],
  );
  const coAuthorDetails = coAuthors.map(
    (author: CoAuthor) => `${author.scholar_id} - ${author.name}`,
  );
  coAuthorDetails.push(...STATIC_COAUTHORS_FALLBACK);
  const coAuthorsFormatted = coAuthorDetails.join('\n');
  const isPartialList = coAuthors.length === 0;

  const embedCode = `<script src="https://rummerlab.com/embed/scholar.js"></script>
<div id="scholar-embed" scholar-id="YOUR_SCHOLAR_ID"></div>`;

  return (
    <PageShell narrow>
      <PageHeader
        title="Hello Collaborators"
        subtitle="Embed your Google Scholar profile on your website"
      />

      <div className="prose prose-lg max-w-none dark:prose-invert">
        <p>
          This guide is exclusively for collaborators of Dr. Jodie Rummer. It outlines a
          straightforward process to embed your Google Scholar profile onto your website,
          enhancing its academic relevance and showcasing your publications directly to your
          audience.
        </p>
        <p>This Google Scholar data is updated once a week.</p>
        <p>Copy and paste the following embed code into the HTML of your website:</p>
        <pre tabIndex={0} aria-label="Embed code" className="overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
          <code>{embedCode}</code>
        </pre>
        <p>
          Replace &quot;YOUR_SCHOLAR_ID&quot; with your Google Scholar ID found below or in the URL
          when on your Google Scholar — e.g.,{' '}
          <a
            href="https://scholar.google.com/citations?user=ynWS968AAAAJ&hl=en&oi=ao"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://scholar.google.com/citations?user=<strong>ynWS968AAAAJ</strong>&hl=en&oi=ao
          </a>
        </p>
        <p>Here are the Google Scholar IDs of Dr. Jodie Rummer&apos;s collaborators:</p>
        {isPartialList ? (
          <p className="text-sm text-amber-600 dark:text-amber-400">
            Collaborator list is temporarily unavailable; showing known IDs. The full list will
            appear when the data source is reachable.
          </p>
        ) : null}
        <pre tabIndex={0} aria-label="Co-author Google Scholar IDs" className="overflow-x-auto rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
          <code>{coAuthorsFormatted}</code>
        </pre>
      </div>
    </PageShell>
  );
}
