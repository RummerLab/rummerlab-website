import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageShellProps {
  children: ReactNode;
  className?: string;
  narrow?: boolean;
  wide?: boolean;
}

export function PageShell({ children, className, narrow = false, wide = false }: PageShellProps) {
  return (
    <div className={cn('min-h-[calc(100vh-4rem)] bg-white dark:bg-gray-950', className)}>
      <div
        className={cn(
          'mx-auto px-4 pt-14 pb-24 sm:px-6 sm:pt-20 lg:px-8',
          wide ? 'max-w-[1920px]' : narrow ? 'max-w-4xl' : 'max-w-7xl',
        )}
      >
        {children}
      </div>
    </div>
  );
}
