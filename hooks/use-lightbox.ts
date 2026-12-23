'use client';

import { useState, type KeyboardEvent } from 'react';
import type { LightboxImage } from '@/components/ImageLightbox';

/** State for one `ImageLightbox` that steps through a list, by button or arrow key. */
export const useLightbox = (images: LightboxImage[]) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const lastIndex = images.length - 1;

  const handleOpen = (index: number) => {
    setSelectedIndex(index);
    setIsOpen(true);
  };
  const handleClose = () => setIsOpen(false);
  const handlePrevious = () => setSelectedIndex((index) => Math.max(0, index - 1));
  const handleNext = () => setSelectedIndex((index) => Math.min(lastIndex, index + 1));

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowRight') handleNext();
    if (event.key === 'ArrowLeft') handlePrevious();
  };

  return {
    handleOpen,
    lightboxProps: {
      isOpen,
      image: images[selectedIndex],
      hasPrevious: selectedIndex > 0,
      hasNext: selectedIndex < lastIndex,
      onClose: handleClose,
      onPrevious: handlePrevious,
      onNext: handleNext,
      onKeyDown: handleKeyDown,
    },
  };
};
