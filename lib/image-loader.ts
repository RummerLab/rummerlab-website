interface ImageLoaderProps {
  src: string;
  width: number;
}

/**
 * Points `next/image` at the copies made by `scripts/build-image-sizes.mjs`, so photos do not use
 * Vercel's image allowance. Anything the script does not resize (SVGs, other sites) loads as it is.
 *
 * `images.loaderFile` requires a default export.
 */
export default function imageLoader({ src, width }: ImageLoaderProps): string {
  if (!/^\/(images|media-kit)\/.+\.(jpe?g|png|webp)$/i.test(src)) return src;
  return `/images/sized/${width}${src}.webp`;
}
