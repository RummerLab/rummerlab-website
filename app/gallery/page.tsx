import type { Metadata } from 'next';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { GalleryGrid } from './GalleryGrid';
import { gallerySections } from './galleryData';
import { PageShell } from '@/components/layout/PageShell';
import { PageHeader } from '@/components/layout/PageHeader';

export const metadata: Metadata = {
  title: 'Gallery | RummerLab',
  description:
    'Photo gallery showcasing marine research, conservation efforts, and life in the RummerLab.',
  alternates: { canonical: '/gallery' },
};

export default function GalleryPage() {
  return (
    <PageShell>
      <PageHeader title="Photo Gallery" subtitle="Exploring marine life through our lens" />

      <div className="space-y-28">
        {gallerySections.map((section, sectionIndex) => (
          <section key={section.title}>
            <SectionHeading title={section.title}>
              <p>{section.description}</p>
            </SectionHeading>
            <GalleryGrid images={section.images} preloadLead={sectionIndex === 0} />
          </section>
        ))}
      </div>
    </PageShell>
  );
}
