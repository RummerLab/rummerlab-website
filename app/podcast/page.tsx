import type { Metadata } from 'next';
import { podcastEpisodes } from '@/lib/post-source';
import { sanitizeSlugForUrl } from '@/lib/utils';
import { PageShell } from '@/components/layout/PageShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { ArticleCard } from '@/components/layout/ArticleCard';

export const metadata: Metadata = {
  title: 'Athletes of the Reef Podcast | RummerLab',
  description:
    'Athletes of the Reef brings you into the world of sharks and reef fishes pushing the limits of life in a changing ocean. Hosted by Dr Jodie Rummer and the RummerLab team.',
  alternates: { canonical: '/podcast' },
};

export default function PodcastPage() {
  const posts = podcastEpisodes.getAll();

  return (
    <PageShell>
      <PageHeader
        title="Athletes of the Reef podcast"
        subtitle="Athletes of the Reef brings you into the world of sharks and reef fishes pushing the limits of life in a changing ocean. Hosted by marine biologist Dr Jodie Rummer, along with guest host Alex Morgan, and the RummerLab team."
      />

      {posts.length === 0 ? (
        <p className="text-lg text-muted">No episodes yet. Check back soon!</p>
      ) : (
        <div className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
          {posts.map((post, index) => (
            <ArticleCard
              key={post.slug}
              title={post.title}
              href={`/podcast/${sanitizeSlugForUrl(post.slug)}`}
              date={post.date}
              excerpt={post.excerpt}
              coverImage={post.coverImage}
              coverImageAlt={post.coverImageAlt}
              preload={index === 0}
              extraLinks={[
                ...(post.spotify ? [{ href: post.spotify, label: 'Listen on Spotify' }] : []),
                ...(post.youtube ? [{ href: post.youtube, label: 'Watch on YouTube' }] : []),
                ...(post.paper ? [{ href: post.paper, label: 'Read Paper' }] : []),
              ]}
            />
          ))}
        </div>
      )}
    </PageShell>
  );
}
