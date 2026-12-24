import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import sizes from '@/data/image-sizes.json';
import imageLoader from './image-loader';
import { buildImageSizes } from '../scripts/build-image-sizes.mjs';

const widths = [...sizes.imageSizes, ...sizes.deviceSizes];

describe('imageLoader', () => {
  it('leaves files the build does not resize as they are', () => {
    for (const src of [
      '/images/icon.svg',
      '/RummerLab_icon.svg',
      '/media-kit/logo.svg',
      '/papers/paper.pdf',
      'https://physioshark.org/images/logo.png',
    ]) {
      expect(imageLoader({ src, width: 640 })).toBe(src);
    }
  });
});

describe('buildImageSizes', () => {
  let root: string;
  let publicDir: string;
  let cacheDir: string;
  const photos = ['/images/gallery/shark.jpg', '/images/SHARK.JPG', '/media-kit/logo.png'];

  beforeAll(async () => {
    root = mkdtempSync(path.join(os.tmpdir(), 'image-sizes-'));
    publicDir = path.join(root, 'public');
    cacheDir = path.join(root, 'cache');
    for (const photo of photos) {
      const file = path.join(publicDir, photo);
      mkdirSync(path.dirname(file), { recursive: true });
      // Stored on its side, as phones do; it should come out upright, 700 wide.
      const image = sharp({ create: { width: 300, height: 700, channels: 3, background: '#088' } });
      await (photo.endsWith('.png') ? image.png() : image.withMetadata({ orientation: 6 }).jpeg()).toFile(file);
    }
    writeFileSync(path.join(publicDir, 'images', 'icon.svg'), '<svg/>');
    await buildImageSizes({ publicDir, cacheDir });
  });

  afterAll(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('makes a file at every address the loader can ask for', () => {
    for (const src of photos) {
      for (const width of widths) {
        const file = path.join(publicDir, imageLoader({ src, width }));
        expect(existsSync(file), file).toBe(true);
      }
    }
  });

  it('turns photos upright and never enlarges them', async () => {
    const getSize = async (width: number) => {
      const { format, width: actual, height } = await sharp(
        path.join(publicDir, imageLoader({ src: photos[0], width })),
      ).metadata();
      return { format, actual, height };
    };
    expect(await getSize(640)).toEqual({ format: 'webp', actual: 640, height: 274 });
    expect(await getSize(1920)).toEqual({ format: 'webp', actual: 700, height: 300 });
  });

  it('reuses finished files, and drops those of photos that are gone', async () => {
    expect(await buildImageSizes({ publicDir, cacheDir })).toEqual({ photos: 3, resized: 0 });

    const stale = path.join(cacheDir, 'old-640.webp');
    writeFileSync(stale, '');
    utimesSync(stale, 0, 0);
    await buildImageSizes({ publicDir, cacheDir });
    expect(existsSync(stale)).toBe(false);
    expect(readdirSync(cacheDir).length).toBeGreaterThan(0);
  });
});
