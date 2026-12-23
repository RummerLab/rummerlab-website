import fs from 'fs';
import path from 'path';
import matter from '@11ty/gray-matter';
import { remark } from 'remark';
import remarkHtml from 'remark-html';

export interface PostGalleryImage {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
}

/** A Markdown post: a podcast episode or a lab blog post. */
export interface Post {
  slug: string;
  title: string;
  date: string;
  excerpt?: string;
  coverImage?: string;
  coverImageAlt?: string;
  paper?: string;
  podcast?: string;
  spotify?: string;
  youtube?: string;
  journal?: string;
  journalUrl?: string;
  doi?: string;
  gallery?: PostGalleryImage[];
  content: string;
  htmlContent: string;
}

export interface PostSource {
  /** Every post, newest first. */
  getAll: () => Post[];
  /** `null` if there is no such post, or the slug is not a plain file name. */
  getBySlug: (slug: string) => Post | null;
  getAllSlugs: () => string[];
}

// remark-html sanitizes by default; do not pass `sanitize: false`.
const processMarkdown = (content: string): string => {
  const processedContent = remark().use(remarkHtml).processSync(content);
  return processedContent.toString();
};

const toPost = (slug: string, fileContents: string): Post => {
  const { data, content } = matter(fileContents);
  const htmlContent = processMarkdown(content);

  return {
    slug,
    title: data.title || '',
    date: data.date || '',
    excerpt: data.excerpt || undefined,
    coverImage: data.coverImage || undefined,
    coverImageAlt: data.coverImageAlt || undefined,
    paper: data.paper || undefined,
    podcast: data.podcast || undefined,
    spotify: data.spotify || undefined,
    youtube: data.youtube || undefined,
    journal: data.journal || undefined,
    journalUrl: data.journalUrl || undefined,
    doi: data.doi || undefined,
    gallery: data.gallery || undefined,
    content,
    htmlContent,
  };
};

/** Reads the Markdown posts in one folder at the project root. */
export const createPostSource = (folder: string): PostSource => {
  const directory = path.join(process.cwd(), folder);

  const getAllSlugs = (): string[] => {
    if (!fs.existsSync(directory)) {
      return [];
    }

    return fs
      .readdirSync(directory)
      .filter((fileName) => fileName.endsWith('.md'))
      .map((fileName) => fileName.replace(/\.md$/, ''));
  };

  const getBySlug = (slug: string): Post | null => {
    // Anything that could point outside the folder is not a post.
    if (slug.includes('..') || /[/\\]/.test(slug)) {
      return null;
    }

    const fullPath = path.join(directory, `${slug}.md`);
    if (!fs.existsSync(fullPath)) {
      return null;
    }

    return toPost(slug, fs.readFileSync(fullPath, 'utf8'));
  };

  const getAll = (): Post[] =>
    getAllSlugs()
      .map((slug) =>
        toPost(slug, fs.readFileSync(path.join(directory, `${slug}.md`), 'utf8')),
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return { getAll, getBySlug, getAllSlugs };
};

/** Athletes of the Reef episodes, served at `/podcast`. */
export const podcastEpisodes = createPostSource('_podcast-episodes');

/** Lab blog posts, served at `/blog`. */
export const labBlogPosts = createPostSource('_blog');
