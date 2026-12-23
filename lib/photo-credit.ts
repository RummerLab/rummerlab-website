import { gallerySections } from '@/app/gallery/galleryData';

const creditsBySrc = new Map(
  gallerySections.flatMap((section) =>
    section.images.map((image) => [image.src, image.credit] as const),
  ),
);

/** Photographer credit for a gallery photo, so pages never retype (or forget) one. */
export const getPhotoCredit = (src: string): string | undefined => creditsBySrc.get(src);
