import Image from 'next/image';
import { getInitials } from '@/lib/initials';
import { cn } from '@/lib/utils';
import type { TeamMember } from '@/types/team';

interface MemberPortraitProps {
  member: TeamMember;
  sizes: string;
  preload?: boolean;
  className?: string;
  initialsClassName?: string;
}

/** Portrait that fills its positioned parent, or the person's initials without a photo. */
export function MemberPortrait({
  member,
  sizes,
  preload = false,
  className,
  initialsClassName,
}: MemberPortraitProps) {
  if (!member.image) {
    return (
      <div
        className={cn(
          'absolute inset-0 flex items-center justify-center bg-gray-100 font-display text-5xl font-bold text-lagoon-700 dark:bg-gray-900 dark:text-lagoon-300',
          initialsClassName,
        )}
        aria-hidden="true"
      >
        {getInitials(member.name)}
      </div>
    );
  }

  return (
    <Image
      src={member.image}
      alt={member.alt || `Photo of ${member.name}`}
      fill
      sizes={sizes}
      quality={85}
      preload={preload}
      className={cn('object-cover object-[50%_10%]', className)}
    />
  );
}
