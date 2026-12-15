import type { Metadata } from 'next';
import { ButtonLink } from '@/components/layout/ButtonLink';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';

export const metadata: Metadata = {
  title: 'Page Not Found | RummerLab',
  description: 'The requested page on RummerLab could not be found.',
};

export default function NotFound() {
  return (
    <PageShell narrow>
      <PageHeader
        title="Page Not Found"
        subtitle="The page you're looking for may have moved or no longer exists."
      />

      <div className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center">
        <p className="text-gray-600 dark:text-gray-300">
          Explore our latest marine biology research, scientific publications, or meet the
          RummerLab team at James Cook University.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" variant="primary">
            Return Home
          </ButtonLink>
          <ButtonLink href="/research" variant="secondary">
            Research
          </ButtonLink>
          <ButtonLink href="/publications" variant="secondary">
            Publications
          </ButtonLink>
          <ButtonLink href="/team" variant="secondary">
            Team
          </ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}
