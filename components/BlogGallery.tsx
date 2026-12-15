'use client';

import Image from 'next/image';
import { useState, type KeyboardEvent } from 'react';
import { ImageLightbox } from '@/components/ImageLightbox';
import type { BlogGalleryImage } from '@/lib/blog';

interface BlogGalleryProps {
  images: BlogGalleryImage[];
}

export default function BlogGallery({ images }: BlogGalleryProps) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  if (!images || images.length === 0) {
    return null;
  }

  const handleImageClick = (index: number) => {
    setSelectedImage(index);
    setIsLightboxOpen(true);
  };

  const handleCloseModal = () => {
    setIsLightboxOpen(false);
  };

  const handleNext = () => {
    if (selectedImage < images.length - 1) {
      setSelectedImage(selectedImage + 1);
    }
  };

  const handlePrevious = () => {
    if (selectedImage > 0) {
      setSelectedImage(selectedImage - 1);
    }
  };

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (!isLightboxOpen) return;
    if (event.key === 'ArrowRight') {
      handleNext();
    } else if (event.key === 'ArrowLeft') {
      handlePrevious();
    }
  };

  const currentImage = images[selectedImage] ?? images[0];

  return (
    <>
      <div className="my-12">
        <h2 className="mb-6 text-3xl font-bold text-gray-900 dark:text-gray-100">Photo Gallery</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              onClick={() => handleImageClick(index)}
              aria-label={`View ${image.alt} in fullscreen`}
              className="group relative flex w-full flex-col overflow-hidden rounded-lg bg-white text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-gray-900"
            >
              <div className="relative aspect-video w-full bg-gray-100 dark:bg-gray-800">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="flex flex-1 flex-col justify-start p-4">
                {image.caption && (
                  <p className="text-sm text-gray-700 dark:text-gray-300">{image.caption}</p>
                )}
                {image.credit && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{image.credit}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {currentImage && (
        <ImageLightbox
          isOpen={isLightboxOpen}
          onClose={handleCloseModal}
          image={currentImage}
          closeLabel="Close gallery"
          sizes="(max-width: 1200px) 100vw, 1200px"
          hasPrevious={selectedImage > 0}
          hasNext={selectedImage < images.length - 1}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onKeyDown={handleDialogKeyDown}
        />
      )}
    </>
  );
}
