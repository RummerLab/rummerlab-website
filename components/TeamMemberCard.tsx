'use client';

import { useState } from 'react';
import { MemberPortrait } from '@/components/MemberPortrait';
import { MemberSocialLinks, TeamMemberModal } from '@/components/TeamMemberModal';
import { getMemberProfileLines } from '@/lib/team';
import { cn } from '@/lib/utils';
import { type TeamMember } from '@/types/team';

type TeamMemberCardVariant = 'default' | 'featured' | 'compact';

interface TeamMemberCardProps {
  member: TeamMember;
  variant?: TeamMemberCardVariant;
  preload?: boolean;
  isPast?: boolean;
}

const PORTRAIT_SIZES: Record<TeamMemberCardVariant, string> = {
  featured: '(min-width: 1280px) 480px, (min-width: 768px) 40vw, 100vw',
  default: '(min-width: 1280px) 384px, (min-width: 640px) 50vw, 100vw',
  compact: '96px',
};

export function TeamMemberCard({
  member,
  variant = 'default',
  preload = false,
  isPast = false,
}: TeamMemberCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isCompact = variant === 'compact';
  const isFeatured = variant === 'featured';
  const { title, role, affiliations } = getMemberProfileLines(member, isPast);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <article
        className={cn(
          'group relative',
          isCompact && 'flex items-center gap-4',
          isFeatured &&
            'grid gap-x-16 gap-y-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center',
        )}
      >
        <div
          className={cn(
            'relative overflow-hidden bg-gray-100 dark:bg-gray-900',
            isCompact ? 'h-20 w-20 shrink-0 rounded-lg' : 'aspect-4/5 rounded-xl',
          )}
        >
          <MemberPortrait
            member={member}
            sizes={PORTRAIT_SIZES[variant]}
            preload={preload}
            className="transition-transform duration-1000 ease-out motion-safe:group-hover:scale-[1.03]"
            initialsClassName={isCompact ? 'text-xl' : undefined}
          />
        </div>

        <div className={cn(!isCompact && !isFeatured && 'mt-5')}>
          <h3
            className={cn(
              'text-gray-900 dark:text-white',
              isFeatured && 'font-display text-3xl font-bold sm:text-4xl',
              isCompact && 'font-semibold',
              !isFeatured && !isCompact && 'text-xl font-bold',
            )}
          >
            {/* The button covers the whole card; the social links sit above it. */}
            <button
              type="button"
              onClick={handleOpenModal}
              aria-haspopup="dialog"
              className="cursor-pointer text-left transition-colors group-hover:text-lagoon-700 after:absolute after:inset-0 dark:group-hover:text-lagoon-300"
            >
              {member.name}
              <span className="sr-only">, view full profile</span>
            </button>
          </h3>
          <p
            className={cn(
              'text-lagoon-700 dark:text-lagoon-300',
              isFeatured ? 'mt-2 text-xl' : isCompact ? 'text-sm' : 'mt-1',
            )}
          >
            {title && !isCompact ? `${title}, ${role}` : role}
          </p>

          {!isCompact && affiliations.length > 0 && (
            <ul className="mt-3 space-y-1 text-gray-600 dark:text-gray-400">
              {affiliations.map((affiliation) => (
                <li key={`${affiliation.institution}-${affiliation.role}`}>
                  {affiliation.role} at {affiliation.institution}
                  {affiliation.department && `, ${affiliation.department}`}
                  {affiliation.location && `, ${affiliation.location}`}
                </li>
              ))}
            </ul>
          )}

          {!isCompact && member.description && (
            <p
              className={cn(
                'mt-4 text-muted',
                isFeatured ? 'line-clamp-6 max-w-[60ch] text-lg' : 'line-clamp-3',
              )}
            >
              {member.description}
            </p>
          )}

          {!isCompact && <MemberSocialLinks member={member} className="relative mt-4 w-fit" />}
        </div>
      </article>

      <TeamMemberModal
        member={member}
        isPast={isPast}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </>
  );
}
