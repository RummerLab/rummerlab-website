import type { Metadata } from 'next';
import SupportOurResearch from '../../components/SupportOurResearch';
import { PageShell } from '@/components/layout/PageShell';
import { PageHeader } from '@/components/layout/PageHeader';

export const metadata: Metadata = {
  title: 'Support Our Research | RummerLab',
  description:
    'Help RummerLab protect marine ecosystems by supporting our "Baby Sharks in a Changing World" and conservation physiology research.',
  alternates: { canonical: '/donations' },
};

export default function DonationsPage() {
  return (
    <PageShell>
      <PageHeader
        title="Support Our Research"
        subtitle='Help us protect marine ecosystems by supporting our "Baby Sharks in a Changing World" project.'
      />
      <SupportOurResearch />
    </PageShell>
  );
}
