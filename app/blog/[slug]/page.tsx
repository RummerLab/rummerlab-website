import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllSiteBlogSlugs, getSiteBlogPostBySlug } from '@/lib/site-blog';
import { PostArticle } from '@/components/layout/PostArticle';
import { sanitizeSlugForUrl } from '@/lib/utils';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllSiteBlogSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getSiteBlogPostBySlug(slug);

  if (!post) {
    return {
      title: 'Post Not Found | RummerLab',
    };
  }

  const title = `${post.title} | RummerLab`;
  const description = post.excerpt || post.content.substring(0, 160);
  const url = `https://rummerlab.com/blog/${sanitizeSlugForUrl(slug)}`;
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
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getSiteBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return <PostArticle post={post} backHref="/blog" backLabel="Back to RummerLab blog" />;
}
