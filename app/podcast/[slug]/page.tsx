import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { podcastEpisodes } from '@/lib/post-source';
import { PostArticle } from '@/components/layout/PostArticle';
import { sanitizeSlugForUrl } from '@/lib/utils';

interface PodcastEpisodePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = podcastEpisodes.getAllSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: PodcastEpisodePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = podcastEpisodes.getBySlug(slug);

  if (!post) {
    return {
      title: 'Episode Not Found | RummerLab',
    };
  }

  const title = `${post.title} | Athletes of the Reef`;
  const description = post.excerpt || post.content.substring(0, 160);
  const url = `https://rummerlab.com/podcast/${sanitizeSlugForUrl(slug)}`;
  const coverImageUrl = post.coverImage
    ? `https://rummerlab.com${post.coverImage}`
    : 'https://rummerlab.com/images/rummerlab_logo_transparent.png';
  const coverImageAlt = post.coverImageAlt || post.title;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'RummerLab',
      images: [
        {
          url: coverImageUrl,
          width: 1200,
          height: 630,
          alt: coverImageAlt,
        },
      ],
      locale: 'en_US',
      type: 'article',
      publishedTime: post.date,
      authors: ['RummerLab'],
      ...(post.journal && {
        section: post.journal,
      }),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [coverImageUrl],
      creator: '@rummerlab',
      site: '@rummerlab',
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    ...(post.doi && {
      other: {
        'citation_doi': post.doi,
        ...(post.journal && {
          'citation_journal_title': post.journal,
        }),
      },
    }),
  };
}

export default async function PodcastEpisodePage({ params }: PodcastEpisodePageProps) {
  const { slug } = await params;
  const post = podcastEpisodes.getBySlug(slug);

  if (!post) {
    notFound();
  }

  return <PostArticle post={post} backHref="/podcast" backLabel="Back to Athletes of the Reef Podcast" />;
}
