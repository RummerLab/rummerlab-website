'use client';

import { useCallback } from 'react';

const ScrollDownArrow = () => {
  const handleClick = useCallback(() => {
    const missionSection =
      document.getElementById('mission') ?? document.querySelector('section:nth-of-type(2)');
    if (!missionSection) return;

    const behavior =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';
    missionSection.scrollIntoView({ behavior });
  }, []);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 hidden justify-center sm:flex">
      <button
        type="button"
        className="pointer-events-auto motion-safe:animate-bounce rounded-full p-2 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        onClick={handleClick}
        aria-label="Scroll to mission section"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </button>
    </div>
  );
};

export default ScrollDownArrow;
