import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import nextConfig from '@/next.config';
import { getImageSources } from './image-files';

describe('getImageSources', () => {
  let publicDir: string;

  beforeAll(() => {
    publicDir = mkdtempSync(path.join(os.tmpdir(), 'image-files-'));
    mkdirSync(path.join(publicDir, 'images', 'gallery'), { recursive: true });
    for (const width of ['640', '828']) {
      const folder = path.join(publicDir, 'images', 'sized', width, 'images', 'gallery');
      mkdirSync(folder, { recursive: true });
      writeFileSync(path.join(folder, 'shark.jpg.webp'), '');
    }
    for (const file of ['logo.png', '.DS_Store', 'gallery/shark.jpg', 'gallery/a b (1).jpg']) {
      writeFileSync(path.join(publicDir, 'images', file), '');
    }
  });

  afterAll(() => {
    rmSync(publicDir, { recursive: true, force: true });
  });

  it('lists every file, escaped for a source pattern, and all sizes of a photo as one', () => {
    expect(getImageSources(publicDir)).toEqual([
      '/images/gallery/a%20b%20\\(1\\).jpg',
      '/images/gallery/shark.jpg',
      '/images/logo.png',
      '/images/sized/:width(640|828)/images/gallery/shark.jpg.webp',
    ]);
  });
});

describe('long-lived caching in next.config.ts', () => {
  it('covers every image file, and no pattern that could match a missing one', async () => {
    const rules = (await nextConfig.headers?.()) ?? [];
    const cached = rules
      .filter(({ headers }) => headers.some(({ key }) => key === 'Cache-Control'))
      .map(({ source }) => source);

    expect(cached).toEqual(getImageSources());
    expect(cached.length).toBeGreaterThan(0);
    const withoutWidths = cached.map((source) => source.replace(/:width\([\d|]+\)/, ''));
    expect(withoutWidths.filter((source) => /(?<!\\)[:*(]/.test(source))).toEqual([]);
  });
});
