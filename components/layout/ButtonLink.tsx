import Link from 'next/link';
import { type ComponentProps } from 'react';
import { needsPlainAnchor } from '@/lib/link-target';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'white' | 'outline-white' | 'give';

interface ButtonLinkProps extends Omit<ComponentProps<'a'>, 'href'> {
  href: string;
  variant?: ButtonVariant;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-lagoon-600 text-white hover:bg-lagoon-700',
  secondary:
    'border border-gray-300 bg-transparent text-gray-900 hover:border-gray-400 hover:bg-gray-100 dark:border-gray-700 dark:text-white dark:hover:border-gray-600 dark:hover:bg-white/10',
  white: 'bg-white text-gray-950 hover:bg-lagoon-100',
  'outline-white': 'border border-white/50 bg-transparent text-white hover:border-white hover:bg-white/10',
  give: 'bg-ochre-400 text-gray-950 hover:bg-ochre-300',
};

/** Button styling for elements that cannot be a Next link: `<button>` and file downloads. */
export const buttonClasses = (variant: ButtonVariant = 'primary', className?: string): string =>
  cn(
    'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg px-7 py-3 text-center font-semibold transition-colors duration-200',
    'focus-visible:outline-2 focus-visible:outline-offset-2',
    variantClasses[variant],
    className,
  );

export function ButtonLink({ href, variant = 'primary', className, children, ...props }: ButtonLinkProps) {
  const classes = buttonClasses(variant, className);

  if (needsPlainAnchor(href)) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}
