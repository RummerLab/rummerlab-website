import Link from 'next/link';
import { type ReactNode } from 'react';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { needsPlainAnchor } from '@/lib/link-target';
import { cn } from '@/lib/utils';

interface ArrowLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

const linkClass =
  'group/arrow inline-flex items-center gap-2 font-semibold text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 transition-colors hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40 dark:hover:decoration-lagoon-300';
const iconClass =
  'h-4 w-4 shrink-0 transition-transform duration-300 ease-out motion-safe:group-hover/arrow:translate-x-0.5';

/** Text link with a drawn arrow. Outside URLs and files open in a new tab, with an outward arrow. */
export function ArrowLink({ href, children, className }: ArrowLinkProps) {
  if (needsPlainAnchor(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cn(linkClass, className)}>
        {children}
        <FiArrowUpRight className={iconClass} aria-hidden="true" />
        <span className="sr-only">(opens in new tab)</span>
      </a>
    );
  }

  return (
    <Link href={href} className={cn(linkClass, className)}>
      {children}
      <FiArrowRight className={iconClass} aria-hidden="true" />
    </Link>
  );
}
