'use client';

import Image from 'next/image';
import { useState, type MouseEvent } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { getInitials } from '@/lib/initials';

interface TooltipPerson {
  id: number;
  name: string;
  designation: string;
  image: string;
}

const avatarClass =
  'relative h-16 w-16 rounded-full border-3 border-white transition-transform duration-300 ease-out motion-safe:group-hover:scale-110 dark:border-gray-950';

// Google Scholar has no photo for some coauthors. The initials sit underneath, and
// the photo stays invisible until it has loaded, so a failed request never shows a
// broken-image icon, even one that fails before React has loaded.
const PersonAvatar = ({ person }: { person: TooltipPerson }) => {
  const [hasLoaded, setHasLoaded] = useState(false);

  return (
    <span
      role="img"
      aria-label={person.name}
      className={`${avatarClass} flex items-center justify-center overflow-hidden bg-lagoon-100 font-semibold text-lagoon-800 dark:bg-lagoon-900 dark:text-lagoon-100`}
    >
      {getInitials(person.name)}
      <Image
        height={100}
        width={100}
        src={person.image}
        alt=""
        // Bypass /_next/image: Vercel optimizer gets 502 from scholar.googleusercontent.com
        unoptimized
        onLoad={(event) => setHasLoaded(event.currentTarget.naturalWidth > 0)}
        className={`absolute inset-0 h-full w-full object-cover object-top ${hasLoaded ? '' : 'opacity-0'}`}
      />
    </span>
  );
};

export const AnimatedTooltip = ({ items }: { items: TooltipPerson[] }) => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const springConfig = { stiffness: 100, damping: 12 };
  const x = useMotionValue(0);
  const rotate = useSpring(useTransform(x, [-100, 100], [-20, 20]), springConfig);
  const translateX = useSpring(useTransform(x, [-100, 100], [-30, 30]), springConfig);

  const handleMouseMove = (event: MouseEvent<HTMLLIElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - left - width / 2);
  };

  return (
    <MotionConfig reducedMotion="user">
      <ul className="flex flex-wrap gap-y-3 pr-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="group relative -mr-3 hover:z-30"
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
            onMouseMove={handleMouseMove}
          >
            <AnimatePresence mode="wait">
              {hoveredId === item.id && (
                // Outer div owns CSS centering; motion only nudges/tilts so
                // Framer Motion transform does not override -translate-x-1/2.
                <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-3 -translate-x-1/2">
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.9 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: { type: 'spring', stiffness: 320, damping: 24 },
                    }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    style={{ x: translateX, rotate }}
                    className="w-max max-w-64 rounded-lg bg-gray-950 px-4 py-2.5 text-center shadow-card dark:bg-gray-800"
                  >
                    <span className="block font-semibold text-white">{item.name}</span>
                    <span className="mt-0.5 block text-sm text-gray-300">{item.designation}</span>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
            <PersonAvatar person={item} />
          </li>
        ))}
      </ul>
    </MotionConfig>
  );
};
