import type { Metadata } from 'next';
import { AnimatedCollaborators } from '@/components/AnimatedCollaborators';
import { CollaboratorsMap } from '@/components/collaborators/CollaboratorsMap';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';
import { SectionHeading } from '@/components/layout/SectionHeading';
import {
  collaboratorsCatalog,
  getCollaboratorHref,
  type CollaboratorPerson,
} from '@/data/collaborators';

export const metadata: Metadata = {
  title: 'Collaborators | RummerLab',
  description: 'Our research collaborators from around the world',
  alternates: { canonical: '/collaborators' },
};

// Coauthors come from the Scholar service and change rarely.
export const revalidate = 86400;

const CollaboratorList = ({ people }: { people: CollaboratorPerson[] }) => (
  <ul className="gap-x-12 sm:columns-2">
    {people.map((person) => {
      const href = getCollaboratorHref(person);
      return (
        <li key={`${person.name}-${person.affiliation}`} className="break-inside-avoid pb-4">
          {href ? (
            <a
              href={href}
              className="font-semibold text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40"
              target="_blank"
              rel="noopener noreferrer"
            >
              {person.name}
            </a>
          ) : (
            <span className="font-semibold text-gray-900 dark:text-gray-50">{person.name}</span>
          )}
          <span className="block text-muted">{person.affiliation}</span>
        </li>
      );
    })}
  </ul>
);

export default function Collaborators() {
  return (
    <PageShell>
      <PageHeader
        title="Collaborators"
        subtitle="Our research collaborators from around the world"
      />

      <section aria-labelledby="collaborators-map-heading">
        <SectionHeading id="collaborators-map-heading" title="Global Network" className="mb-8">
          <p>Institutions and partners collaborating with RummerLab worldwide.</p>
        </SectionHeading>
        <CollaboratorsMap />
      </section>

      <div className="mt-16">
        <AnimatedCollaborators />
      </div>

      <div className="mt-20">
        {collaboratorsCatalog.regions.map((region) => (
          <section
            key={region.id}
            className="grid gap-x-16 gap-y-6 border-t border-gray-200 pt-10 pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] dark:border-gray-800"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{region.title}</h2>
            <CollaboratorList people={region.people} />
          </section>
        ))}
        {collaboratorsCatalog.updatedFromScholarAt && (
          <p className="border-t border-gray-200 pt-6 text-sm text-muted dark:border-gray-800">
            Affiliations last refreshed from Google Scholar on{' '}
            {collaboratorsCatalog.updatedFromScholarAt}.
          </p>
        )}
      </div>
    </PageShell>
  );
}
