'use client';

import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('Unhandled application error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-gray-950 px-6 py-12 text-center text-gray-100">
        <div className="max-w-lg space-y-6">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            RummerLab — Unexpected Error
          </h1>
          <p className="text-gray-300">
            Something went wrong while rendering the site. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-lagoon-600 px-6 py-3 font-medium text-white transition-colors hover:bg-lagoon-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
