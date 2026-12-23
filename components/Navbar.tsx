'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { RummerLabMark } from '@/components/RummerLabMark';
import { cn } from '@/lib/utils';
import { DesktopNav } from './navbar/DesktopNav';
import { MobileNavDrawer } from './navbar/MobileNavDrawer';
import { NAV_ITEMS } from './navbar/nav-config';
import { SocialLinksGroup } from './SocialLinksGroup';

export default function Navbar() {
  const pathname = usePathname() || '/';
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isAtHeroTop, setIsAtHeroTop] = useState(true);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeDropdown === null) return;

    const handleOutsidePointerDown = (event: globalThis.PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, [activeDropdown]);

  // The homepage hero marks its top edge; the header stays clear while that mark is on screen.
  useEffect(() => {
    const sentinel = document.querySelector('[data-hero-sentinel]');
    if (!sentinel) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsAtHeroTop(entry.isIntersecting);
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [pathname]);

  const isOverHero = pathname === '/' && isAtHeroTop && !isMenuOpen;

  const handleLinkClick = () => {
    setIsMenuOpen(false);
    setActiveDropdown(null);
  };

  const handleToggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const handleDropdownPointerEnter = (label: string, event: PointerEvent<HTMLLIElement>) => {
    if (event.pointerType === 'touch') return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    setActiveDropdown(label);
  };

  const handleDropdownPointerLeave = (event: PointerEvent<HTMLLIElement>) => {
    if (event.pointerType === 'touch') return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    setActiveDropdown(null);
  };

  const handleDropdownBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setActiveDropdown(null);
    }
  };

  const handleDropdownKeyDown = (label: string, event: KeyboardEvent<HTMLLIElement>) => {
    if (event.key === 'Escape') {
      setActiveDropdown(null);
      triggerRefs.current[label]?.focus();
    }
  };

  const handleMobileMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      setIsMenuOpen(false);
      mobileToggleRef.current?.focus();
    }
  };

  return (
    <header
      data-surface={isOverHero ? 'dark' : 'page'}
      className={cn(
        'group/surface fixed top-0 right-0 left-0 z-50 border-b transition-colors duration-300',
        isOverHero
          ? 'border-transparent bg-transparent'
          : 'border-gray-200 bg-white/95 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/95',
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-lagoon-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-white"
      >
        Skip to main content
      </a>

      <nav ref={navRef} aria-label="Primary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-3">
            <div className="flex shrink-0 items-center">
              <Link
                href="/"
                className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lagoon-500"
                aria-label="RummerLab home"
                onClick={handleLinkClick}
              >
                <RummerLabMark
                  className="shrink-0"
                  imageClassName="h-8 w-auto transition-[filter] duration-300 sm:h-9 dark:brightness-0 dark:invert group-data-[surface=dark]/surface:brightness-0 group-data-[surface=dark]/surface:invert"
                />
                <span className="font-display text-xl font-bold text-gray-900 transition-colors duration-300 sm:text-2xl dark:text-white group-data-[surface=dark]/surface:text-white">
                  RummerLab
                </span>
              </Link>
            </div>

            <DesktopNav
              pathname={pathname}
              navItems={NAV_ITEMS}
              activeDropdown={activeDropdown}
              triggerRefs={triggerRefs}
              onToggleDropdown={setActiveDropdown}
              onLinkClick={handleLinkClick}
              onPointerEnterDropdown={handleDropdownPointerEnter}
              onPointerLeaveDropdown={handleDropdownPointerLeave}
              onBlurDropdown={handleDropdownBlur}
              onKeyDownDropdown={handleDropdownKeyDown}
            />

            <SocialLinksGroup
              iconSizeClass="h-5 w-5"
              className="hidden shrink-0 items-center space-x-4 xl:flex"
              onLinkClick={handleLinkClick}
            />

            <div className="flex shrink-0 items-center lg:hidden">
              <button
                ref={mobileToggleRef}
                type="button"
                onClick={handleToggleMenu}
                aria-expanded={isMenuOpen}
                aria-controls="mobile-nav-menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-gray-500 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lagoon-500 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-50 group-data-[surface=dark]/surface:text-white group-data-[surface=dark]/surface:hover:bg-white/15"
              >
                <span className="sr-only">
                  {isMenuOpen ? 'Close main menu' : 'Open main menu'}
                </span>
                <svg
                  className={`${isMenuOpen ? 'hidden' : 'block'} h-6 w-6`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
                <svg
                  className={`${isMenuOpen ? 'block' : 'hidden'} h-6 w-6`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <MobileNavDrawer
          pathname={pathname}
          navItems={NAV_ITEMS}
          isMenuOpen={isMenuOpen}
          onLinkClick={handleLinkClick}
          onKeyDown={handleMobileMenuKeyDown}
        />
      </nav>
    </header>
  );
}
