import Image from 'next/image';
import { type ReactNode } from 'react';
import { PhotoFigure } from '@/components/layout/PhotoFigure';
import { cn } from '@/lib/utils';

interface PageHeaderPhoto {
  src: string;
  alt: string;
  credit?: string;
  /** Focal point, e.g. `object-[50%_30%]`. */
  className?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  logoSrc?: string;
  logoAlt?: string;
  logoClassName?: string;
  /** Invert monochrome logos for dark backgrounds (e.g. RummerLab wordmark). */
  invertLogoInDark?: boolean;
  /** Wide photograph under the title. */
  photo?: PageHeaderPhoto;
  children?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  logoSrc,
  logoAlt = '',
  logoClassName,
  invertLogoInDark = false,
  photo,
  children,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('mb-14 sm:mb-16', className)}>
      <div className="flex flex-col-reverse items-start gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl space-y-5">
          <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl lg:text-6xl lg:leading-[1.05] dark:text-white">
            {title}
          </h1>
          {subtitle && <p className="max-w-[60ch] text-lg text-muted sm:text-xl">{subtitle}</p>}
          {children}
        </div>
        {logoSrc && (
          <div className={cn('relative h-32 w-32 shrink-0 sm:h-40 sm:w-40', logoClassName)}>
            <Image
              src={logoSrc}
              alt={logoAlt}
              fill
              sizes="160px"
              className={cn(
                'object-contain',
                invertLogoInDark && 'dark:brightness-0 dark:invert',
              )}
              preload
            />
          </div>
        )}
      </div>
      {photo && (
        <PhotoFigure
          src={photo.src}
          alt={photo.alt}
          credit={photo.credit}
          className="mt-10 sm:mt-14"
          frameClassName="aspect-4/3 sm:aspect-21/9"
          imageClassName={photo.className}
          sizes="(min-width: 1280px) 1216px, 100vw"
          preload
        />
      )}
    </header>
  );
}
