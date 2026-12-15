'use client';

import { useEffect } from 'react';
import { ButtonLink } from '@/components/layout/ButtonLink';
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
    <PageShell narrow>
      <PageHeader
        title="Something Went Wrong"
        subtitle="We ran into an unexpected problem loading this page."
      />

      <div className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center">
        <p className="text-gray-600 dark:text-gray-300">
          Please try reloading the page, or return to the RummerLab homepage.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-blue-600/90 px-8 py-3 font-medium text-white shadow-lg transition-all duration-200 hover:bg-blue-600 hover:shadow-blue-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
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
