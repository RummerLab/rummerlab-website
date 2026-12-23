import { ArrowLink } from '@/components/layout/ArrowLink';
import { JODIE_SCHOLAR_PROFILE_URL, RUMMERLAB_GITHUB_URL } from '@/lib/paper-shared';
import type { ScholarProfileMetrics } from '@/lib/scholar-profile';

interface PublicationsLinksProps {
  metrics: ScholarProfileMetrics;
  paperCount: number;
}

export const PublicationsLinks = ({ metrics, paperCount }: PublicationsLinksProps) => {
  const statItems = [
    { label: 'Citations', value: metrics.citedby },
    { label: 'h-index', value: metrics.hindex },
    { label: 'i10-index', value: metrics.i10index },
    { label: 'PDFs', value: paperCount },
  ];

  return (
    <section
      aria-label="Citation metrics"
      className="mb-14 flex flex-col gap-x-16 gap-y-8 border-y border-gray-200 py-8 lg:flex-row lg:items-end lg:justify-between dark:border-gray-800"
    >
      <dl className="flex flex-wrap gap-x-12 gap-y-6 sm:gap-x-16">
        {statItems.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse">
            <dt className="text-muted">{stat.label}</dt>
            <dd className="font-display text-4xl font-bold text-gray-900 dark:text-white">
              {stat.value.toLocaleString('en-US')}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col items-start gap-3">
        <ArrowLink href={JODIE_SCHOLAR_PROFILE_URL}>{metrics.name} on Google Scholar</ArrowLink>
        <ArrowLink href={RUMMERLAB_GITHUB_URL}>RummerLab code on GitHub</ArrowLink>
      </div>
    </section>
  );
};
