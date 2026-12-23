'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MotionConfig, motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import { cn } from '@/lib/utils';

/** How far each column drifts, in pixels, while the grid scrolls past. */
const PARALLAX_TRAVEL = 40;

export interface ParallaxProject {
  title: string;
  link: string;
  thumbnail: string;
  alt: string;
  credit: string;
  /** Focal point, e.g. `object-[50%_30%]`. */
  imageClassName?: string;
}

interface HeroParallaxProps {
  projects: ParallaxProject[];
}

interface ParallaxCardProps {
  project: ParallaxProject;
  y: MotionValue<string>;
  className?: string;
}

const ParallaxCard = ({ project, y, className }: ParallaxCardProps) => (
  // The offset is a CSS variable that only applies from md up, where there are two
  // columns. In a single column, opposing offsets would push cards over each other.
  // Reduced motion is handled in CSS too, so the server and browser markup match.
  <motion.div
    style={{ '--parallax-y': y } as never}
    className={cn('motion-safe:md:translate-y-(--parallax-y)', className)}
  >
    <motion.div
      initial={{ y: 32 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        href={project.link}
        className="group relative block aspect-4/5 overflow-hidden rounded-xl bg-gray-900 focus-visible:outline-2 focus-visible:outline-offset-4 sm:aspect-4/3"
      >
        <Image
          src={project.thumbnail}
          alt={project.alt}
          fill
          quality={85}
          className={cn(
            'object-cover transition-transform duration-1000 ease-out motion-safe:group-hover:scale-[1.03]',
            project.imageClassName,
          )}
          sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
        />
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-gray-950/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 sm:p-8">
          <h3 className="font-display text-2xl font-bold text-white lg:text-3xl">{project.title}</h3>
          <FiArrowRight
            className="mb-1 h-6 w-6 shrink-0 text-white transition-transform duration-300 ease-out motion-safe:group-hover:translate-x-1.5"
            aria-hidden="true"
          />
        </div>
      </Link>
      <p className="mt-2.5 text-right text-sm text-gray-500 dark:text-gray-400">{project.credit}</p>
    </motion.div>
  </motion.div>
);

export const HeroParallax = ({ projects }: HeroParallaxProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });

  // Left column drifts down and right column drifts up, as before.
  const leftY = useTransform(scrollYProgress, (progress) => `${(progress - 0.5) * 2 * PARALLAX_TRAVEL}px`);
  const rightY = useTransform(scrollYProgress, (progress) => `${(0.5 - progress) * 2 * PARALLAX_TRAVEL}px`);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={ref} className="grid gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-12 md:pt-10">
        {projects.map((project, index) => (
          <ParallaxCard
            key={project.title}
            project={project}
            y={index % 2 === 0 ? leftY : rightY}
            className={index % 2 === 1 ? 'md:mt-24' : index > 0 ? 'md:-mt-24' : undefined}
          />
        ))}
      </div>
    </MotionConfig>
  );
};
