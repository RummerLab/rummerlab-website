import Link from 'next/link';
import { TeamMemberCard } from '@/components/TeamMemberCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { externalLinks } from '@/data/links';
import teamData from '@/data/team.json';
import { partitionTeamMembers } from '@/lib/team';
import { cn } from '@/lib/utils';
import type { TeamMember } from '@/types/team';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Our Team | RummerLab',
  description:
    'Meet the dedicated researchers, students, and staff of the RummerLab, where we conduct cutting-edge research in marine biology and conservation.',
  alternates: { canonical: '/team' },
};

type TeamSectionVariant = 'default' | 'featured' | 'compact';

interface TeamSectionProps {
  id: string;
  title: string;
  subtitle?: ReactNode;
  members: TeamMember[];
  preloadCount?: number;
  isPast?: boolean;
  variant?: TeamSectionVariant;
}

const GRID_CLASSES: Record<TeamSectionVariant, string> = {
  featured: 'grid gap-14',
  default: 'grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3',
  compact: 'grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const JUMP_LINKS = [
  { href: '#current-members', label: 'Current members' },
  { href: '#collaborators', label: 'Collaborators' },
  { href: '#past-members', label: 'Past members' },
];

const inlineLinkClass =
  'text-lagoon-700 underline decoration-lagoon-600/30 underline-offset-4 hover:decoration-lagoon-600 dark:text-lagoon-300 dark:decoration-lagoon-300/40';

const TeamSection = ({
  id,
  title,
  subtitle,
  members,
  preloadCount = 0,
  isPast = false,
  variant = 'default',
}: TeamSectionProps) => {
  if (members.length === 0) return null;

  return (
    <section id={id} className="mt-24 scroll-mt-24" aria-labelledby={`${id}-heading`}>
      <SectionHeading id={`${id}-heading`} title={title}>
        {subtitle && <p>{subtitle}</p>}
      </SectionHeading>
      <div className={GRID_CLASSES[variant]}>
        {members.map((member, index) => (
          <TeamMemberCard
            key={member.name}
            member={member}
            variant={variant}
            preload={index < preloadCount}
            isPast={isPast}
          />
        ))}
      </div>
    </section>
  );
};

export default function TeamPage() {
  const members = teamData as TeamMember[];
  const { chiefInvestigators, currentMembers, collaborators, pastMembers } =
    partitionTeamMembers(members);

  return (
    <PageShell>
      <PageHeader
        title="Our Team"
        subtitle="Meet the dedicated researchers, students, and staff of the RummerLab."
      >
        <nav aria-label="On this page" className="pt-2">
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {JUMP_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={cn(inlineLinkClass, 'font-semibold')}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <section id="principal-investigator" aria-labelledby="principal-investigator-heading">
        <h2 id="principal-investigator-heading" className="sr-only">
          Principal Investigator
        </h2>
        {chiefInvestigators.map((member) => (
          <TeamMemberCard key={member.name} member={member} variant="featured" preload />
        ))}
      </section>

      <section className="mt-16 rounded-xl bg-gray-100 p-6 sm:p-10 dark:bg-gray-900">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Potential students, a little advice…
        </h2>
        <div className="mt-4 max-w-[68ch] space-y-3 text-lg text-muted">
          <p>
            Prof. Scott Keogh has compiled an excellent list of resources and advice for students
            and postdoctoral fellows{' '}
            <a
              href={externalLinks.studentResources}
              target="_blank"
              rel="noopener noreferrer"
              className={inlineLinkClass}
            >
              here
            </a>
            .
          </p>
          <p>
            And if you&apos;re about to contact me to inquire about graduate school (MSc, PhD),{' '}
            <a
              href={externalLinks.graduateSchool}
              target="_blank"
              rel="noopener noreferrer"
              className={inlineLinkClass}
            >
              check this out
            </a>
            !
          </p>
          <p>
            Interested in joining? See{' '}
            <Link href="/join" className={inlineLinkClass}>
              opportunities
            </Link>
            .
          </p>
        </div>
      </section>

      <TeamSection
        id="current-members"
        title="Current Members"
        subtitle="Students, postdocs, and staff currently working with the lab."
        members={currentMembers}
      />

      <TeamSection
        id="collaborators"
        title="Collaborators"
        subtitle={
          <>
            Partner researchers working closely with the lab. Explore the full network and map on our{' '}
            <Link href="/collaborators" className={inlineLinkClass}>
              collaborators page
            </Link>
            .
          </>
        }
        members={collaborators}
      />

      <TeamSection
        id="past-members"
        title="Past Members"
        subtitle="Alumni and former lab members. We are proud of everyone who has been part of RummerLab."
        members={pastMembers}
        isPast
        variant="compact"
      />
    </PageShell>
  );
}
