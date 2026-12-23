import Image from 'next/image';
import { getPhotoCredit } from '@/lib/photo-credit';
import { cn } from '@/lib/utils';

interface PhotoFigureProps {
  src: string;
  alt: string;
  /** Photographer credit, shown under the photo. Gallery photos fill this in themselves. */
  credit?: string;
  caption?: string;
  /** Aspect ratio and radius overrides for the photo frame. */
  frameClassName?: string;
  imageClassName?: string;
  className?: string;
  sizes: string;
  preload?: boolean;
}

export function PhotoFigure({
  src,
  alt,
  credit = getPhotoCredit(src),
  caption,
  frameClassName,
  imageClassName,
  className,
  sizes,
  preload = false,
}: PhotoFigureProps) {
  return (
    <figure className={className}>
      <div
        className={cn(
          'relative aspect-3/2 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900',
          frameClassName,
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          quality={85}
          preload={preload}
          className={cn('object-cover', imageClassName)}
        />
      </div>
      {(caption || credit) && (
        <figcaption className="mt-2.5 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
          {caption && <span>{caption}</span>}
          {credit && <span className={cn(!caption && 'ml-auto')}>{credit}</span>}
        </figcaption>
      )}
    </figure>
  );
}
