'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImageLightbox } from '@/components/ImageLightbox';
import { isValidImageUrl } from '@/lib/article-image';

interface ArticleImageProps {
  image: {
    url: string;
    alt: string;
  };
}

export function ArticleImage({ image }: ArticleImageProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const urlOk = isValidImageUrl(image.url);
  if (!urlOk || imageError) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        aria-label={`View full image: ${image.alt}`}
        className="group relative aspect-square w-full shrink-0 overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lagoon-500 md:w-64"
      >
        <Image
          src={image.url}
          alt={image.alt}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-110"
          sizes="(max-width: 768px) 100vw, 256px"
          onError={() => setImageError(true)}
          unoptimized={true}
        />
        {/* Hover/focus overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm text-white">View full image</span>
          </div>
        </div>
      </button>

      <ImageLightbox
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        image={{
          src: image.url,
          alt: image.alt || 'Full article image',
        }}
        closeLabel="Close image"
        unoptimized={true}
        onImageError={() => setImageError(true)}
      />
    </>
  );
}
