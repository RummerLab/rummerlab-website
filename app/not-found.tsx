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
    <PageShell>
      <PageHeader
        title="Page Not Found"
        subtitle="The page you're looking for may have moved or no longer exists."
      />

      <div className="max-w-2xl space-y-8">
        <p className="text-lg text-muted">
          Explore our latest marine biology research, scientific publications, or meet the
          RummerLab team at James Cook University.
        </p>

        <div className="flex flex-wrap gap-3">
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
