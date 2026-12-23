import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createPostSource, labBlogPosts, podcastEpisodes } from './post-source';

const sources = [
  {
    name: 'podcast episodes',
    source: podcastEpisodes,
    knownSlug: 'wheeler-et-al-2025-biology-open',
    otherSlug: 'fincast-baby-shark-research-french-polynesia',
    otherFolder: '_blog',
  },
  {
    name: 'lab blog posts',
    source: labBlogPosts,
    knownSlug: 'fincast-baby-shark-research-french-polynesia',
    otherSlug: 'wheeler-et-al-2025-biology-open',
    otherFolder: '_podcast-episodes',
  },
];

describe.each(sources)('$name', ({ source, knownSlug, otherSlug, otherFolder }) => {
  it('lists every slug once, newest post first', () => {
    const posts = source.getAll();
    const times = posts.map((post) => new Date(post.date).getTime());

    expect(posts.map((post) => post.slug).sort()).toEqual(source.getAllSlugs().sort());
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it('reads a known post', () => {
    const post = source.getBySlug(knownSlug);

    expect(post?.slug).toBe(knownSlug);
    expect(post?.title).not.toBe('');
    expect(post?.htmlContent).toContain('<p>');
  });

  it('returns null for an unknown slug, including one from the other folder', () => {
    expect(source.getBySlug('no-such-post')).toBeNull();
    expect(source.getBySlug(otherSlug)).toBeNull();
  });

  it('returns null for slugs that are not a plain file name in its folder', () => {
    // The README and the other folder's post exist, so only the guard stops them being read.
    for (const slug of [
      '../package',
      '../README',
      `../${otherFolder}/${otherSlug}`,
      path.join(process.cwd(), 'README'),
      `./${knownSlug}`,
      `..\\${otherFolder}\\${otherSlug}`,
      `..%2F${otherFolder}%2F${otherSlug}`,
      'a..b',
    ]) {
      expect(source.getBySlug(slug)).toBeNull();
    }
  });
});

describe('createPostSource', () => {
  let root: string;

  beforeAll(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'post-source-'));
    fs.mkdirSync(path.join(root, 'posts'));
    const write = (file: string, text: string) =>
      fs.writeFileSync(path.join(root, 'posts', file), text);
    write('a-older.md', '---\ntitle: Older\ndate: "2025-01-01"\n---\nOld.\n');
    write(
      'b-newer.md',
      '---\ndate: "2026-01-01"\n---\n<script>alert(1)</script>\n\n[x](javascript:alert(1))\n',
    );
    write('notes.txt', 'not a post');
    vi.spyOn(process, 'cwd').mockReturnValue(root);
  });

  afterAll(() => {
    vi.restoreAllMocks();
    fs.rmSync(root, { recursive: true, force: true });
  });

  it('sorts by date and ignores files that are not Markdown', () => {
    const source = createPostSource('posts');

    expect(source.getAll().map((post) => post.slug)).toEqual(['b-newer', 'a-older']);
    expect(source.getAllSlugs().sort()).toEqual(['a-older', 'b-newer']);
  });

  it('strips unsafe HTML and fills in missing fields', () => {
    const post = createPostSource('posts').getBySlug('b-newer');

    expect(post?.title).toBe('');
    expect(post?.htmlContent).not.toMatch(/<script|javascript:/);
  });

  it('returns nothing for a missing folder', () => {
    const source = createPostSource('missing');

    expect(source.getAll()).toEqual([]);
    expect(source.getAllSlugs()).toEqual([]);
    expect(source.getBySlug('a-older')).toBeNull();
  });
});
