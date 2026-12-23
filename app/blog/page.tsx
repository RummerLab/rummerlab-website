import type { Metadata } from 'next';
import { getAllSiteBlogPosts } from '@/lib/site-blog';
import { sanitizeSlugForUrl } from '@/lib/utils';
import { PageShell } from '@/components/layout/PageShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { ArticleCard } from '@/components/layout/ArticleCard';

export const metadata: Metadata = {
  title: 'Blog | RummerLab',
  description:
    'RummerLab notes on shark physiology, reef science, Physioshark fieldwork, and public conversations about a changing ocean.',
  alternates: { canonical: '/blog' },
};

export default function BlogPage() {
  const posts = getAllSiteBlogPosts();

  return (
    <PageShell>
      <PageHeader
        title="RummerLab blog"
        subtitle="Notes from the lab: shark and reef physiology, Physioshark fieldwork on Mo'orea, and the public conversations that follow the science."
      />

      {posts.length === 0 ? (
        <p className="text-lg text-muted">No posts yet. Check back soon!</p>
      ) : (
        <div className="divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-800 dark:border-gray-800">
          {posts.map((post, index) => (
            <ArticleCard
              key={post.slug}
              title={post.title}
              href={`/blog/${sanitizeSlugForUrl(post.slug)}`}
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
