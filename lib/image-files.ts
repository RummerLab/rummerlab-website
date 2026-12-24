import { readdirSync } from 'node:fs';
import path from 'node:path';

/**
 * `headers()` sources in `next.config.ts` for every file under `public/images`.
 *
 * Headers are applied before the site knows whether a file exists, so a pattern such as
 * `/images/:path*` would also tell browsers and Cloudflare to keep a "not found" for a year.
 */
export const getImageSources = (publicDir = path.join(process.cwd(), 'public')): string[] =>
  readdirSync(path.join(publicDir, 'images'), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => {
      const file = path.relative(publicDir, path.join(entry.parentPath, entry.name));
      const url = file.split(path.sep).map(encodeURIComponent).join('/');
      // These characters have a meaning in a `source` pattern.
      return `/${url.replace(/[\\()*!']/g, '\\$&')}`;
    })
    .sort();
