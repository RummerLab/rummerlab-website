'use client';

import Image from 'next/image';
import type { KeyboardEvent } from 'react';
import { ModalDialog } from '@/components/ui/ModalDialog';

export interface LightboxImage {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
}

interface ImageLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  image: LightboxImage;
  closeLabel?: string;
  unoptimized?: boolean;
  onImageError?: () => void;
  sizes?: string;
  hasPrevious?: boolean;
  hasNext?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLDialogElement>) => void;
}

export function ImageLightbox({
  isOpen,
  onClose,
  image,
  closeLabel = 'Close lightbox',
  unoptimized = false,
  onImageError,
  sizes = '100vw',
  hasPrevious = false,
  hasNext = false,
  onPrevious,
  onNext,
  onKeyDown,
}: ImageLightboxProps) {
  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={image.alt || 'Image lightbox'}
      backdropVariant="dark"
      onKeyDown={onKeyDown}
      className="h-[92dvh] w-[min(calc(100%-2rem),80rem)] max-w-none overflow-hidden rounded-xl bg-black/95 text-white shadow-2xl"
    >
      <div className="relative flex h-full flex-col">
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="absolute right-4 top-4 z-10 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-black/60 p-2 text-white transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          aria-label={closeLabel}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="relative min-h-0 flex-1 w-full p-4 sm:p-8">
          {hasPrevious && onPrevious && (
            <button
              type="button"
              onClick={onPrevious}
              className="absolute left-3 top-1/2 z-10 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-3xl font-bold text-white transition-colors hover:bg-black/80 hover:text-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              aria-label="Previous image"
            >
              ‹
            </button>
          )}

          <Image
            src={image.src}
            alt={image.alt}
            fill
            className="object-contain"
            sizes={sizes}
            quality={unoptimized ? undefined : 85}
            unoptimized={unoptimized}
            onError={onImageError}
          />

          {hasNext && onNext && (
            <button
              type="button"
              onClick={onNext}
              className="absolute right-3 top-1/2 z-10 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-3xl font-bold text-white transition-colors hover:bg-black/80 hover:text-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              aria-label="Next image"
            >
              ›
            </button>
          )}
        </div>

        {(image.caption || image.credit) && (
          <div className="border-t border-white/10 bg-black/80 px-4 py-3 text-center text-white sm:px-6 sm:py-4">
            {image.caption && (
              <p className="text-sm font-light leading-relaxed text-white sm:text-base">
                {image.caption}
              </p>
            )}
            {image.credit && (
              <p className="mt-1 text-xs font-light text-gray-300 sm:text-sm">
                {image.credit}
              </p>
            )}
          </div>
        )}
      </div>
    </ModalDialog>
  );
}

export default ImageLightbox;
