/**
 * Make every size of the site's own photos that `next/image` can ask for, as WebP files under
 * public/images/sized/. `lib/image-loader.ts` builds the matching addresses.
 *
 * Finished files are kept in .next/cache, which Vercel restores between builds, so only new or
 * changed photos are resized.
 */
import { createHash, randomUUID } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const QUALITY = 85;
const FOLDERS = ['images', 'media-kit'];
const sizes = JSON.parse(
  readFileSync(new URL('../data/image-sizes.json', import.meta.url), 'utf8'),
);
const WIDTHS = [...sizes.imageSizes, ...sizes.deviceSizes];

const listPhotos = (publicDir) =>
  FOLDERS.filter((folder) => existsSync(path.join(publicDir, folder)))
    .flatMap((folder) =>
      readdirSync(path.join(publicDir, folder), { recursive: true }).map((file) =>
        path.join(folder, file),
      ),
    )
    .filter(
      (file) =>
        /\.(jpe?g|png|webp)$/i.test(file) && !file.startsWith(path.join('images', 'sized') + path.sep),
    );

export const buildImageSizes = async ({ publicDir, cacheDir }) => {
  const outDir = path.join(publicDir, 'images', 'sized');
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(cacheDir, { recursive: true });

  const photos = listPhotos(publicDir);
  const used = new Set();
  let resized = 0;

  const buildPhoto = async (photo) => {
    const source = readFileSync(path.join(publicDir, photo));
    const hash = createHash('sha256')
      .update(`${sharp.versions.sharp} ${QUALITY}\n`)
      .update(source)
      .digest('hex')
      .slice(0, 32);
    for (const width of WIDTHS) {
      const cached = path.join(cacheDir, `${hash}-${width}.webp`);
      used.add(path.basename(cached));
      if (!existsSync(cached)) {
        // Written under another name first, so an interrupted build leaves no half-made file. The
        // name is unique because two copies of one photo may be resized at the same time.
        const unfinished = `${cached}.${randomUUID()}.tmp`;
        await sharp(source)
          .autoOrient()
          .resize({ width, withoutEnlargement: true })
          .webp({ quality: QUALITY })
          .toFile(unfinished);
        renameSync(unfinished, cached);
        resized += 1;
      }
      const target = path.join(outDir, String(width), `${photo}.webp`);
      mkdirSync(path.dirname(target), { recursive: true });
      copyFileSync(cached, target);
    }
  };

  const queue = [...photos];
  const work = async () => {
    for (let photo = queue.shift(); photo; photo = queue.shift()) await buildPhoto(photo);
  };
  await Promise.all(Array.from({ length: Math.min(4, os.availableParallelism()) }, work));

  // Keep the cache from growing with photos that were removed or changed.
  for (const file of readdirSync(cacheDir)) {
    if (!used.has(file)) rmSync(path.join(cacheDir, file));
  }

  return { photos: photos.length, resized };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { photos, resized } = await buildImageSizes({
    publicDir: path.join(process.cwd(), 'public'),
    cacheDir: path.join(process.cwd(), '.next', 'cache', 'image-sizes'),
  });
  console.log(`Photo sizes ready for ${photos} photos (${resized} files resized, the rest reused)`);
}
