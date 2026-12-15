import Link from 'next/link';
import type {
  FocusEvent,
  KeyboardEvent,
  MutableRefObject,
  PointerEvent,
} from 'react';
import { FaChevronDown } from 'react-icons/fa';
import { getSubmenuId, isRouteActive, type NavItem } from './nav-config';

interface DesktopNavProps {
  pathname: string;
  navItems: NavItem[];
  activeDropdown: string | null;
  triggerRefs: MutableRefObject<Record<string, HTMLButtonElement | null>>;
  onToggleDropdown: (label: string | null) => void;
  onLinkClick: () => void;
  onPointerEnterDropdown: (label: string, event: PointerEvent<HTMLLIElement>) => void;
  onPointerLeaveDropdown: (event: PointerEvent<HTMLLIElement>) => void;
  onBlurDropdown: (event: FocusEvent<HTMLLIElement>) => void;
  onKeyDownDropdown: (label: string, event: KeyboardEvent<HTMLLIElement>) => void;
}

const DESKTOP_LINK_BASE =
  'link-underline rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-200 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 xl:px-3';
const ACTIVE_TEXT_CLASS =
  'font-semibold text-blue-700 dark:text-blue-300 underline decoration-2 underline-offset-4';
const INACTIVE_DESKTOP_TEXT_CLASS = 'text-gray-700 dark:text-gray-200';

export function DesktopNav({
  pathname,
  navItems,
  activeDropdown,
  triggerRefs,
  onToggleDropdown,
  onLinkClick,
  onPointerEnterDropdown,
  onPointerLeaveDropdown,
  onBlurDropdown,
  onKeyDownDropdown,
}: DesktopNavProps) {
  return (
    <ul className="hidden min-w-0 flex-1 items-center justify-end gap-x-1 lg:flex xl:gap-x-3">
      <li>
        <Link
          href="/"
          aria-current={isRouteActive(pathname, '/') ? 'page' : undefined}
          className={`${DESKTOP_LINK_BASE} ${
            isRouteActive(pathname, '/') ? ACTIVE_TEXT_CLASS : INACTIVE_DESKTOP_TEXT_CLASS
          }`}
        >
          Home
        </Link>
      </li>
      {navItems.map((item) => {
        if (item.type === 'dropdown') {
          const submenuId = getSubmenuId(item.label);
          const isOpen = activeDropdown === item.label;
          const hasActiveChild = item.items.some((subItem) =>
            isRouteActive(pathname, subItem.href),
          );

          return (
            <li
              key={item.label}
              className="relative"
              onPointerEnter={(event) => onPointerEnterDropdown(item.label, event)}
              onPointerLeave={onPointerLeaveDropdown}
              onBlur={onBlurDropdown}
              onKeyDown={(event) => onKeyDownDropdown(item.label, event)}
            >
              <button
                ref={(el) => {
                  triggerRefs.current[item.label] = el;
                }}
                type="button"
                className={`flex cursor-pointer items-center rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-200 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 xl:px-3 ${
                  hasActiveChild ? ACTIVE_TEXT_CLASS : INACTIVE_DESKTOP_TEXT_CLASS
                }`}
                onClick={() => onToggleDropdown(isOpen ? null : item.label)}
                aria-expanded={isOpen}
                aria-controls={submenuId}
              >
                {item.label}
                <FaChevronDown
                  className={`ml-1 h-3 w-3 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <div
                id={submenuId}
                className={`absolute left-0 top-full z-50 w-52 origin-top-left pt-2 transition-all duration-200 ${
                  isOpen
                    ? 'visible translate-y-0 scale-100 opacity-100'
                    : 'invisible pointer-events-none -translate-y-1 scale-95 opacity-0'
                }`}
              >
                <ul className="rounded-md border border-gray-200/70 bg-white py-1 shadow-lg dark:border-gray-800 dark:bg-gray-900">
                  {item.items.map((subItem) => {
                    const isChildActive = isRouteActive(pathname, subItem.href);
                    return (
                      <li key={subItem.href}>
                        <Link
                          href={subItem.href}
                          aria-current={isChildActive ? 'page' : undefined}
                          className={`block px-4 py-2 text-sm transition-colors duration-200 hover:bg-blue-50 hover:text-blue-600 focus-visible:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-500 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 ${
                            isChildActive
                              ? 'bg-blue-50/70 font-semibold text-blue-700 underline decoration-2 underline-offset-4 dark:bg-blue-950/40 dark:text-blue-300'
                              : 'text-gray-700 dark:text-gray-200'
                          }`}
                          onClick={onLinkClick}
                        >
                          {subItem.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          );
        }

        const isItemActive = isRouteActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isItemActive ? 'page' : undefined}
              className={`${DESKTOP_LINK_BASE} ${
                isItemActive ? ACTIVE_TEXT_CLASS : INACTIVE_DESKTOP_TEXT_CLASS
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
