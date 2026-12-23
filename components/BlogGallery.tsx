'use client';

import Image from 'next/image';
import { ImageLightbox } from '@/components/ImageLightbox';
import { useLightbox } from '@/hooks/use-lightbox';
import type { PostGalleryImage } from '@/lib/post-source';

interface BlogGalleryProps {
  images: PostGalleryImage[];
}

export default function BlogGallery({ images }: BlogGalleryProps) {
  const { handleOpen, lightboxProps } = useLightbox(images);

  if (images.length === 0) {
    return null;
  }

  return (
    <>
      <div className="my-12">
        <h2 className="mb-6 text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">Photo Gallery</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              onClick={() => handleOpen(index)}
              aria-label={`View ${image.alt} in fullscreen`}
              className="group block w-full cursor-pointer text-left"
            >
              <div className="relative aspect-3/2 w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-1000 ease-out motion-safe:group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-2.5">
                {image.caption && (
                  <p className="text-sm text-gray-700 dark:text-gray-300">{image.caption}</p>
                )}
                {image.credit && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">{image.credit}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <ImageLightbox
        {...lightboxProps}
        closeLabel="Close gallery"
        sizes="(max-width: 1200px) 100vw, 1200px"
      />
    </>
  );
}
