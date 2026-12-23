import Link from 'next/link';
import type { KeyboardEvent } from 'react';
import { isRouteActive, type NavItem } from './nav-config';
import { SocialLinksGroup } from '../SocialLinksGroup';

interface MobileNavDrawerProps {
  pathname: string;
  navItems: NavItem[];
  isMenuOpen: boolean;
  onLinkClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}

const MOBILE_LINK_BASE =
  'block rounded-md px-3 py-2.5 text-base font-medium transition-colors duration-200 hover:bg-gray-50 hover:text-lagoon-600 dark:hover:bg-gray-800 dark:hover:text-lagoon-400';
const ACTIVE_MOBILE_CLASS =
  'bg-lagoon-50/70 font-semibold text-lagoon-700 underline decoration-2 underline-offset-4 dark:bg-lagoon-950/40 dark:text-lagoon-300';
const INACTIVE_MOBILE_CLASS = 'text-gray-700 dark:text-gray-200';

export function MobileNavDrawer({
  pathname,
  navItems,
  isMenuOpen,
  onLinkClick,
  onKeyDown,
}: MobileNavDrawerProps) {
  return (
    <div
      id="mobile-nav-menu"
      hidden={!isMenuOpen}
      onKeyDown={onKeyDown}
      className={`${
        isMenuOpen ? 'block' : 'hidden'
      } max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950 lg:hidden`}
    >
      <ul className="space-y-1 px-2 pt-2 pb-3">
        <li>
          <Link
            href="/"
            aria-current={isRouteActive(pathname, '/') ? 'page' : undefined}
            className={`${MOBILE_LINK_BASE} ${
              isRouteActive(pathname, '/') ? ACTIVE_MOBILE_CLASS : INACTIVE_MOBILE_CLASS
            }`}
            onClick={onLinkClick}
          >
            Home
          </Link>
        </li>
        {navItems.map((item) =>
          item.type === 'dropdown' ? (
            <li key={item.label}>
              <div className="mt-3 px-3 pt-3 pb-1 text-sm font-semibold text-gray-500 dark:text-gray-400">
                {item.label}
              </div>
              <ul>
                {item.items.map((subItem) => {
                  const isChildActive = isRouteActive(pathname, subItem.href);
                  return (
                    <li key={subItem.href}>
                      <Link
                        href={subItem.href}
                        aria-current={isChildActive ? 'page' : undefined}
                        className={`${MOBILE_LINK_BASE} ${
                          isChildActive ? ACTIVE_MOBILE_CLASS : INACTIVE_MOBILE_CLASS
                        }`}
                        onClick={onLinkClick}
                      >
                        {subItem.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ) : (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isRouteActive(pathname, item.href) ? 'page' : undefined}
                className={`${MOBILE_LINK_BASE} ${
                  isRouteActive(pathname, item.href)
                    ? ACTIVE_MOBILE_CLASS
                    : INACTIVE_MOBILE_CLASS
                }`}
                onClick={onLinkClick}
              >
                {item.label}
              </Link>
            </li>
          ),
        )}
      </ul>
      <SocialLinksGroup
        iconSizeClass="h-6 w-6"
        className="flex justify-center space-x-4 border-t border-gray-200 pt-4 pb-3 dark:border-gray-800"
        onLinkClick={onLinkClick}
      />
    </div>
  );
}
