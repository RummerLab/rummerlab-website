'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImageLightbox } from '@/components/ImageLightbox';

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
