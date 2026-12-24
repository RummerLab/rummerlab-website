import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

/** Where `scripts/build-image-sizes.mjs` puts its copies: `<width>/<path of the photo>.webp`. */
const SIZED_FOLDER = path.join('images', 'sized');

const toSource = (file: string): string => {
  const url = file.split(path.sep).map(encodeURIComponent).join('/');
  // These characters have a meaning in a `source` pattern.
  return `/${url.replace(/[\\()*!']/g, '\\$&')}`;
};

const listFiles = (publicDir: string, folder: string): string[] =>
  existsSync(path.join(publicDir, folder))
    ? readdirSync(path.join(publicDir, folder), { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
        .map((entry) => path.relative(publicDir, path.join(entry.parentPath, entry.name)))
    : [];

/**
 * `headers()` sources in `next.config.ts` for every file under `public/images`, with one source for
 * all the sizes of a photo.
 *
 * Headers are applied before the site knows whether a file exists, so a pattern such as
 * `/images/:path*` would also tell browsers and Cloudflare to keep a "not found" for a year.
 */
export const getImageSources = (publicDir = path.join(process.cwd(), 'public')): string[] => {
  const originals = listFiles(publicDir, 'images')
    .filter((file) => !file.startsWith(SIZED_FOLDER + path.sep))
    .map(toSource);

  const sizedFolder = path.join(publicDir, SIZED_FOLDER);
  const widths = existsSync(sizedFolder) ? readdirSync(sizedFolder).filter((name) => /^\d+$/.test(name)) : [];
  const [firstWidth] = widths;
  const sized = firstWidth
    ? listFiles(path.join(sizedFolder, firstWidth), '.').map(
        (file) => `/images/sized/:width(${widths.join('|')})${toSource(file)}`,
      )
    : [];

  return [...originals, ...sized].sort();
};
