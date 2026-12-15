'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ModalDialog } from '@/components/ui/ModalDialog';

interface ArticleImageProps {
  image: {
    url: string;
    alt: string;
  };
}

// Function to check if URL is a valid image
function isValidImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string') {
    return false;
  }

  // Check for tracking pixels and analytics
  const trackingPatterns = [
    /count\.gif$/,
    /counter\.theconversation\.com/,
    /pixel\.(wp\.com|gif|jpg|png)$/,
    /tracking\.(gif|jpg|png)$/,
    /beacon\./,
    /analytics\./,
    /1x1\.(gif|jpg|png)$/,
    /pixel\.tracking\./,
    /stats\.wp\.com/,
    /placeholder\./,
    /blank\./,
    /transparent\./,
    /facebook\.com\/tr\?/,
    /doubleclick\./,
    /googleusercontent\.com/,
    /news\.google\.com/,
    /google\.com/,
  ];

  // Check if it's a valid image URL
  const imageExtensions = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i;
  const hasValidExtension = imageExtensions.test(url);

  // Allowlist hosts that often serve images without file extensions
  const allowedHostsWithoutExtensions = [
    'images.theconversation.com',
    'media.guim.co.uk',
    'imageio.forbes.com',
    'live-production.wcms.abc-cdn.net.au',
    'abc-cdn.net.au', // wildcard covered below
    'googleusercontent.com',
    'wp.com',
    'wordpress.com',
    'cloudfront.net',
    'amazonaws.com',
    'cosmosmagazine.com',
    'forbesimg.com',
    'oceanographicmagazine.com',
  ];

  // Check if it's not a tracking pixel
  const isNotTracking = !trackingPatterns.some((pattern) => pattern.test(url));

  // Additional check for Google News icons and other unwanted images
  const unwantedPatterns = [/icon/, /logo/, /avatar/, /banner/, /button/, /ad/];
  const isNotUnwanted = !unwantedPatterns.some((pattern) => pattern.test(url.toLowerCase()));

  // Check if it's a valid URL
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();
    const isAllowedHost = allowedHostsWithoutExtensions.some((h) => hostname.endsWith(h));
    return (hasValidExtension && isNotTracking && isNotUnwanted) || isAllowedHost;
  } catch {
    return false;
  }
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
        className="group relative aspect-square w-full shrink-0 overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 md:w-64"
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

      <ModalDialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        ariaLabel={image.alt || 'Full article image'}
        backdropVariant="dark"
        className="max-h-[90dvh] w-auto max-w-[min(calc(100%-2rem),56rem)] overflow-visible rounded-xl bg-black/95 p-2 shadow-2xl"
      >
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            autoFocus
            onClick={() => setIsModalOpen(false)}
            className="absolute right-2 top-2 z-10 inline-flex min-h-10 min-w-10 items-center justify-center rounded-full bg-white p-2 text-gray-900 shadow-md transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
            aria-label="Close image"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <Image
            src={image.url}
            alt={image.alt}
            width={800}
            height={600}
            className="max-h-[85dvh] max-w-full rounded-lg object-contain"
            unoptimized={true}
            onError={() => setImageError(true)}
          />
        </div>
      </ModalDialog>
    </>
  );
}
