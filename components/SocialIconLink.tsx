import type { MouseEventHandler, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Classes for logo images that stay B&W until hover reveals original colour */
export const socialLogoImageClassName =
  'object-contain grayscale brightness-0 transition-all duration-200 group-hover:grayscale-0 group-hover:brightness-100 dark:invert dark:group-hover:invert-0 group-data-[surface=dark]/surface:invert group-data-[surface=dark]/surface:group-hover:invert-0';

type SocialIconLinkProps = {
  href: string;
  ariaLabel: string;
  title?: string;
  children: ReactNode;
  /** Tailwind hover text colour for monochrome brand icons, e.g. hover:text-[#E4405F] */
  hoverColorClass?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  className?: string;
  /** Enables group-hover filters for nested logo images */
  isLogo?: boolean;
};

export const SocialIconLink = ({
  href,
  ariaLabel,
  title,
  children,
  hoverColorClass = 'hover:text-lagoon-600 dark:hover:text-lagoon-400',
  onClick,
  className = '',
  isLogo = false,
}: SocialIconLinkProps) => {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      title={title}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center text-gray-600 opacity-80 transition-all duration-200',
        'hover:opacity-100 focus-visible:opacity-100',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lagoon-500',
        'dark:text-gray-300 group-data-[surface=dark]/surface:text-white',
        isLogo ? 'group' : hoverColorClass,
        className,
      )}
    >
      {children}
    </a>
  );
};
