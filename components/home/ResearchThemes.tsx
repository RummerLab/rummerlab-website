'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import { RESEARCH_THEMES } from '@/data/research-themes';
import { cn } from '@/lib/utils';

/** The lab's themes as an index. On wide screens, pointing at a theme brings up its photo. */
export function ResearchThemes() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <ul className="space-y-12 lg:space-y-0">
        {RESEARCH_THEMES.map((theme, index) => (
          <li key={theme.href} className="lg:border-t lg:border-gray-200 lg:last:border-b lg:dark:border-gray-800">
            <Link
              href={theme.href}
              onPointerEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 lg:rounded-sm lg:py-8"
            >
              <div className="relative mb-5 aspect-3/2 overflow-hidden rounded-xl bg-gray-100 lg:hidden dark:bg-gray-900">
                <Image
                  src={theme.photo.src}
                  alt={theme.photo.alt}
                  fill
                  quality={85}
                  sizes="(min-width: 1024px) 1px, 100vw"
                  className={cn('object-cover', theme.photo.className)}
                />
              </div>
              <span className="flex items-start justify-between gap-6">
                <span>
                  <span className="block font-display text-2xl font-bold text-gray-900 transition-colors duration-200 group-hover:text-lagoon-700 lg:text-3xl dark:text-white dark:group-hover:text-lagoon-300">
                    {theme.title}
                  </span>
                  <span className="mt-2.5 block max-w-[52ch] text-muted lg:text-lg">
                    {theme.description}
                  </span>
                </span>
                <FiArrowRight
                  className="mt-1 h-6 w-6 shrink-0 text-lagoon-600 transition-transform duration-300 ease-out lg:mt-2 motion-safe:group-hover:translate-x-1.5 dark:text-lagoon-300"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="relative hidden lg:block" aria-hidden="true">
        <div className="relative h-full min-h-[34rem] overflow-hidden rounded-xl bg-gray-900">
          {RESEARCH_THEMES.map((theme, index) => (
            <div
              key={theme.href}
              className={cn(
                'absolute inset-0 transition-opacity duration-500 ease-out',
                index === activeIndex ? 'opacity-100' : 'opacity-0',
              )}
            >
              <Image
                src={theme.photo.src}
                alt=""
                fill
                quality={85}
                sizes="(min-width: 1280px) 480px, (min-width: 1024px) 38vw, 1px"
                className={cn(
                  'object-cover transition-transform duration-1000 ease-out motion-reduce:transition-none',
                  index === activeIndex ? 'scale-100' : 'motion-safe:scale-105',
                  theme.photo.className,
                )}
              />
            </div>
          ))}
        </div>
        <p className="absolute top-full right-0 mt-2.5 text-sm text-gray-500 dark:text-gray-400">
          {RESEARCH_THEMES[activeIndex].photo.credit}
        </p>
      </div>
    </div>
  );
}
