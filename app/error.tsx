'use client';

import { useEffect } from 'react';
import { ButtonLink, buttonClasses } from '@/components/layout/ButtonLink';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('Unhandled route error:', error);
  }, [error]);

  return (
    <PageShell>
      <PageHeader
        title="Something Went Wrong"
        subtitle="We ran into an unexpected problem loading this page."
      />

      <div className="max-w-2xl space-y-8">
        <p className="text-lg text-muted">
          Please try reloading the page, or return to the RummerLab homepage.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className={buttonClasses('primary', 'cursor-pointer')}
          >
            Try again
          </button>
          <ButtonLink href="/" variant="secondary">
            Return Home
          </ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}
