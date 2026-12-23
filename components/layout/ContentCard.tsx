import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ContentCardProps {
  children: ReactNode;
  className?: string;
  reveal?: boolean;
  style?: React.CSSProperties;
}

/** A plain container. It does not lift on hover, because it is not a link. */
export function ContentCard({
  children,
  className,
  reveal = false,
  style,
}: ContentCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-gray-200 bg-surface-elevated p-6 sm:p-8 dark:border-gray-800',
        reveal && 'view-reveal',
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
}
