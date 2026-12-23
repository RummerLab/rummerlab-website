import { ButtonLink } from '@/components/layout/ButtonLink';
import { cn } from '@/lib/utils';

const DONATION_PAGES = [
  {
    href: 'https://www.jcu.edu.au/give/give-to-innovation-and-discovery/baby-sharks-in-a-changing-world',
    label: 'Donate (Non-U.S.)',
  },
  {
    href: 'https://jcuamerica.org/home/jcu-physioshark-research-program',
    label: 'Donate (U.S. Tax Deductible)',
  },
];

export function DonateLinks({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:flex-wrap', className)}>
      {DONATION_PAGES.map((page) => (
        <ButtonLink
          key={page.href}
          href={page.href}
          variant="give"
          target="_blank"
          rel="noopener noreferrer"
        >
          {page.label}
        </ButtonLink>
      ))}
    </div>
  );
}
