import type { PaperMetrics as PaperMetricsData } from '@/lib/paper-metrics';
import { cn } from '@/lib/utils';

interface PaperMetricsProps {
  metrics: PaperMetricsData | null;
  className?: string;
}

/** Citation and attention counts. Sources with nothing to report are left out. */
export const PaperMetrics = ({ metrics, className }: PaperMetricsProps) => {
  if (!metrics) return null;

  const items = [
    { label: 'Crossref', value: metrics.crossref },
    { label: 'Altmetric', value: metrics.altmetric },
    { label: 'Google Scholar', value: metrics.gscholar },
  ].filter((item) => item.value > 0);

  if (items.length === 0) return null;

  return (
    <dl className={cn('flex flex-wrap gap-x-5 gap-y-1 text-sm', className)}>
      {items.map((item) => (
        <div key={item.label} className="flex items-baseline gap-1.5">
          <dt className="text-gray-500 dark:text-gray-400">{item.label}</dt>
          <dd className="font-semibold text-gray-900 tabular-nums dark:text-white">
            {item.value.toLocaleString('en-US')}
          </dd>
        </div>
      ))}
    </dl>
  );
};
