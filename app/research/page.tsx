import type { Metadata } from 'next';
import { ArrowLink } from '@/components/layout/ArrowLink';
import { ButtonLink } from '@/components/layout/ButtonLink';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';
import { PhotoFigure } from '@/components/layout/PhotoFigure';
import { PaperList } from '@/components/publications/PaperList';
import { RESEARCH_TOPICS } from '@/data/research-themes';
import { getFeaturedPapers } from '@/lib/papers';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Research | RummerLab',
  description:
    'Explore RummerLab research in marine conservation physiology, shark nurseries, and coral reef ecosystems at James Cook University.',
  alternates: { canonical: '/research' },
};

const RESEARCH_AREAS = [
  {
    title: 'Marine Conservation Physiology',
    description: 'Understanding how marine organisms function in their environment and respond to environmental change.',
    image: '/images/gallery/healthy-reef-great-barrier-reef-rummer.jpg',
    alt: 'Healthy coral reef ecosystem on the Great Barrier Reef',
    projects: [
      'Physiological responses to climate change',
      'Adaptation mechanisms in marine species',
      'Conservation strategies for threatened species'
    ]
  },
  {
    title: 'Shark Research',
    description: 'Investigating shark nursery habitats and the impact of environmental changes on shark populations.',
    image: '/images/gallery/blacktip-reef-shark-nursery-habitat-french-polynesia-huertas.jpg',
    alt: 'Shallow coral reef below green mountains, shark nursery habitat in French Polynesia',
    projects: [
      'Shark nursery habitat mapping',
      'Environmental impacts on shark development',
      'Conservation of shark populations'
    ]
  },
  {
    title: 'Coral Reef Ecosystems',
    description: 'Studying the complex interactions between reef fish and their changing environment.',
    image: '/images/gallery/outer-great-barrier-reef-healthy-corals-rummer.jpg',
    alt: 'Pristine coral formations on the outer Great Barrier Reef',
    projects: [
      'Reef fish physiology',
      'Climate change impacts on reef ecosystems',
      'Coral reef conservation'
    ]
  }
];

const AIMS = [
  'Inform marine conservation policies',
  'Develop strategies for protecting vulnerable species',
  'Advance our understanding of marine ecosystem responses to climate change',
  'Train the next generation of marine scientists',
];

const PARTNERS = [
  { title: 'Academic Partners', text: 'Leading universities and research institutions' },
  {
    title: 'Conservation Organizations',
    text: 'Environmental and marine conservation groups',
  },
  {
    title: 'Government Agencies',
    text: 'Environmental protection and marine resource management',
  },
];

const headingClass = 'text-3xl font-bold text-gray-900 dark:text-white';

export default function ResearchPage() {
  const featuredPublications = getFeaturedPapers(4);

  return (
    <PageShell>
      <PageHeader
        title="Our Research"
        subtitle="The RummerLab focuses on understanding marine ecosystems and their response to environmental changes, with particular emphasis on fish physiology and conservation."
      >
        <nav aria-label="Research areas" className="pt-3">
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {RESEARCH_TOPICS.map((topic) => (
              <li key={topic.href}>
                <ArrowLink href={topic.href}>{topic.title}</ArrowLink>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <div className="space-y-20 lg:space-y-28">
        {RESEARCH_AREAS.map((area, index) => (
          <section
            key={area.title}
            className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
          >
            <PhotoFigure
              src={area.image}
              alt={area.alt}
              preload={index === 0}
              sizes="(min-width: 1280px) 680px, (min-width: 1024px) 55vw, 100vw"
              className={cn(index % 2 === 1 && 'lg:order-last')}
            />
            <div>
              <h2 className={headingClass}>{area.title}</h2>
              <p className="mt-4 text-lg text-muted">{area.description}</p>
              <h3 className="mt-8 font-semibold text-gray-900 dark:text-white">Current Projects</h3>
              <ul className="mt-2 divide-y divide-gray-200 dark:divide-gray-800">
                {area.projects.map((project) => (
                  <li key={project} className="py-3 text-muted">
                    {project}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      {featuredPublications.length > 0 && (
        <section className="mt-28 grid gap-x-16 gap-y-6 border-t border-gray-200 pt-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)] dark:border-gray-800">
          <div>
            <h2 className={headingClass}>Featured Publications</h2>
            <ButtonLink href="/publications" className="mt-6">
              View All Publications
            </ButtonLink>
          </div>
          <PaperList papers={featuredPublications} className="lg:-mt-5" />
        </section>
      )}

      <section className="mt-20 grid gap-x-16 gap-y-6 border-t border-gray-200 pt-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)] dark:border-gray-800">
        <h2 className={headingClass}>Research Impact</h2>
        <div className="prose prose-lg max-w-[68ch] dark:prose-invert">
          <p className="mt-0">
            Our research contributes to understanding and protecting marine ecosystems in the face of
            environmental change. Through our work, we aim to:
          </p>
          <ul>
            {AIMS.map((aim) => (
              <li key={aim}>{aim}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-20 grid gap-x-16 gap-y-6 border-t border-gray-200 pt-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)] dark:border-gray-800">
        <div>
          <h2 className={headingClass}>Research Collaborations</h2>
          <ArrowLink href="/collaborators" className="mt-5">
            Our collaborators
          </ArrowLink>
        </div>
        <dl className="divide-y divide-gray-200 lg:-mt-5 dark:divide-gray-800">
          {PARTNERS.map((partner) => (
            <div key={partner.title} className="py-5">
              <dt className="text-lg font-semibold text-gray-900 dark:text-white">
                {partner.title}
              </dt>
              <dd className="mt-1 text-lg text-muted">{partner.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </PageShell>
  );
}
