import Image from 'next/image';
import { cn } from '@/lib/utils';

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  credit: string;
}

interface GalleryItemProps {
  image: GalleryImage;
  onOpen: () => void;
  isLead?: boolean;
  preload?: boolean;
}

export function GalleryItem({ image, onOpen, isLead = false, preload = false }: GalleryItemProps) {
  return (
    <figure className="group flex h-full flex-col">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`View ${image.alt} in fullscreen`}
        className={cn(
          'relative block aspect-3/2 w-full cursor-zoom-in overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900',
          isLead && 'sm:aspect-auto sm:min-h-72 sm:flex-1',
        )}
      >
        <Image
          src={image.src}
          alt=""
          fill
          preload={preload}
          sizes={
            isLead
              ? '(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw'
              : '(min-width: 1280px) 290px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'
          }
          quality={85}
          className="object-cover transition-transform duration-1000 ease-out motion-safe:group-hover:scale-[1.03]"
        />
      </button>
      <figcaption className="mt-2.5 text-sm">
        <span className="line-clamp-2 text-gray-800 dark:text-gray-200">{image.caption}</span>
        <span className="text-gray-500 dark:text-gray-400">{image.credit}</span>
      </figcaption>
    </figure>
  );
}
