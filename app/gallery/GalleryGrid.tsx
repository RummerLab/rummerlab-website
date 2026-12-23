'use client';

import { GalleryItem, type GalleryImage } from './GalleryItem';
import { ImageLightbox } from '@/components/ImageLightbox';
import { useLightbox } from '@/hooks/use-lightbox';

interface GalleryGridProps {
  images: GalleryImage[];
  /** Set on the first section only, whose lead photo is above the fold. */
  preloadLead?: boolean;
}

/** One gallery section. The first photo leads at double size. */
export function GalleryGrid({ images, preloadLead = false }: GalleryGridProps) {
  const { handleOpen, lightboxProps } = useLightbox(images);

  return (
    <>
      <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {images.map((image, index) => (
          <li key={image.src} className={index === 0 ? 'sm:col-span-2 sm:row-span-2' : undefined}>
            <GalleryItem
              image={image}
              onOpen={() => handleOpen(index)}
              isLead={index === 0}
              preload={preloadLead && index === 0}
            />
          </li>
        ))}
      </ul>
      <ImageLightbox {...lightboxProps} />
    </>
  );
}
