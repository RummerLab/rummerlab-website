import type { Metadata } from 'next';
import { DonateLinks } from '@/components/DonateLinks';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';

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
        photo={{
          src: '/images/gallery/dr-rummer-shark-release-french-polynesia-vierus.jpg',
          alt: 'A young blacktip reef shark swimming away after release, beside the legs of a wading researcher',
          className: 'object-[50%_55%]',
        }}
      >
        <p className="text-lg text-muted">
          To support our research, JCU has established dedicated donation pages:
        </p>
        <DonateLinks className="pt-3" />
      </PageHeader>
    </PageShell>
  );
}
