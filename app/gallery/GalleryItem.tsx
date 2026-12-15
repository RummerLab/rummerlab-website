'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ImageLightbox } from '@/components/ImageLightbox';

interface GalleryItemProps {
  image: {
    src: string;
    alt: string;
    caption: string;
    credit: string;
  };
}

export default function GalleryItem({ image }: GalleryItemProps) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsLightboxOpen(true)}
        aria-label={`View ${image.alt} in fullscreen`}
        className="group relative block aspect-video w-full overflow-hidden rounded-lg bg-gray-100 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-gray-800"
      >
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          quality={85}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 flex flex-col justify-end bg-black/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <div className="space-y-2 p-4">
            <p className="text-sm text-white">{image.caption}</p>
            <p className="text-xs text-gray-300">{image.credit}</p>
          </div>
        </div>
      </button>

      <ImageLightbox
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        image={image}
      />
    </>
  );
}
