import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  title: string;
  id?: string;
  children?: ReactNode;
  /** Link or control aligned with the heading on wide screens. */
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({ title, id, children, action, className }: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'mb-10 flex flex-col items-start gap-x-12 gap-y-4 md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className="max-w-2xl">
        <h2 id={id} className="text-3xl font-bold text-gray-900 sm:text-4xl dark:text-white">
          {title}
        </h2>
        {children && <div className="mt-4 text-lg text-muted">{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
