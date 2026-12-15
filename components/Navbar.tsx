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
import { DesktopNav } from './navbar/DesktopNav';
import { MobileNavDrawer } from './navbar/MobileNavDrawer';
import { NAV_ITEMS } from './navbar/nav-config';
import { SocialLinksGroup } from './navbar/SocialLinksGroup';

export default function Navbar() {
  const pathname = usePathname() || '/';
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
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
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur-xs dark:border-gray-800 dark:bg-gray-950/90">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-white"
      >
        Skip to main content
      </a>

      <nav ref={navRef} aria-label="Primary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-3">
            <div className="flex shrink-0 items-center">
              <Link
                href="/"
                className="group flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
                aria-label="RummerLab home"
                onClick={handleLinkClick}
              >
                <RummerLabMark
                  className="shrink-0 rounded-md bg-white p-0.5 shadow-sm ring-1 ring-black/5 dark:bg-gray-900 dark:ring-white/10"
                  imageClassName="h-8 w-auto sm:h-9 dark:brightness-0 dark:invert"
                />
                <span className="bg-linear-to-r from-blue-600 via-cyan-500 to-blue-600 bg-size-[200%_100%] bg-position-[0%_50%] bg-clip-text text-2xl font-bold text-transparent transition-all duration-500 ease-in-out group-hover:bg-position-[100%_50%] dark:from-blue-400 dark:via-cyan-300 dark:to-blue-400">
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
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md p-2 text-gray-500 transition-colors duration-200 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-gray-50"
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
