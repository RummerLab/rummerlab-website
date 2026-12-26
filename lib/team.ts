import type { TeamMember } from '@/types/team';

const COLLABORATOR_ROLES = new Set([
  'Partner Researcher',
  'Research collaborator',
  'Alumni collaborator',
]);

const isPastMember = (member: TeamMember, now = new Date()): boolean => {
  if (member.role === 'Alumni') return true;
  if (!member.endDate) return false;

  const end = new Date(member.endDate);
  if (Number.isNaN(end.getTime())) return false;
  return end.getTime() < now.getTime();
};

const isSameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * The title, role and affiliation lines to show for a member. For past members these must
 * not read as a position they still hold.
 */
export const getMemberProfileLines = (member: TeamMember, isPast: boolean) => {
  const { role, title, completed } = member;
  const affiliations = member.affiliations ?? [];

  if (!isPast) {
    return {
      title: title && !isSameText(title, role) ? title : null,
      role,
      affiliations,
    };
  }

  let pastRole = role === 'Alumni' ? 'Former lab member' : `Former ${role}`;
  if (completed) {
    pastRole = completed.year
      ? `${completed.degree}, completed ${completed.year}`
      : `${completed.degree}, completed`;
  }

  return {
    title: null,
    role: pastRole,
    affiliations: affiliations.filter((affiliation) => !isSameText(affiliation.role, role)),
  };
};

export const partitionTeamMembers = (members: TeamMember[]) => {
  const past = members.filter((member) => isPastMember(member));
  const active = members.filter((member) => !isPastMember(member));

  const chiefInvestigators = active.filter((member) => member.role === 'Chief Investigator');
  const collaborators = active.filter((member) => COLLABORATOR_ROLES.has(member.role));
  const currentMembers = active.filter(
    (member) => member.role !== 'Chief Investigator' && !COLLABORATOR_ROLES.has(member.role),
  );

  const sortByName = (a: TeamMember, b: TeamMember) => a.name.localeCompare(b.name);

  return {
    chiefInvestigators: chiefInvestigators.toSorted(sortByName),
    currentMembers: currentMembers.toSorted(sortByName),
    collaborators: collaborators.toSorted(sortByName),
    pastMembers: past.toSorted(sortByName),
  };
};

/** Current members nobody has confirmed in the past year, or at all. */
export const getMembersDueForReview = (members: TeamMember[], now = new Date()): TeamMember[] => {
  const cutoff = new Date(now);
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1);
  const cutoffDay = cutoff.toISOString().slice(0, 10);

  return partitionTeamMembers(members).currentMembers.filter(
    ({ lastReviewed }) => !lastReviewed || lastReviewed <= cutoffDay,
  );
};
