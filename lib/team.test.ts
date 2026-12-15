import { describe, expect, it } from 'vitest';
import { partitionTeamMembers } from '@/lib/team';
import type { TeamMember } from '@/types/team';

const makeMember = (
  overrides: Pick<TeamMember, 'name' | 'role'> & Partial<TeamMember>,
): TeamMember => ({
  title: overrides.role,
  email: '',
  startDate: '2023-01-01',
  endDate: null,
  description: 'Marine science researcher.',
  image: '/images/team/placeholder.jpg',
  alt: overrides.name,
  links: {},
  affiliations: [],
  education: [],
  ...overrides,
});

const sampleMembers: TeamMember[] = [
  makeMember({ name: 'Zoe Researcher', role: 'PhD Candidate' }),
  makeMember({ name: 'Dr. Jodie Rummer', role: 'Chief Investigator' }),
  makeMember({ name: 'Dr. Alex Collaborator', role: 'Partner Researcher' }),
  makeMember({ name: 'Maya Alumni', role: 'Alumni' }),
  makeMember({ name: 'Ben Former', role: 'Research Assistant', endDate: '2020-01-01' }),
  makeMember({ name: 'Ada Postdoc', role: 'Postdoctoral Fellow' }),
];

describe('partitionTeamMembers', () => {
  it('partitions PI, current members, collaborators, and past members', () => {
    const result = partitionTeamMembers(sampleMembers);

    expect(result.chiefInvestigators.map((m) => m.name)).toEqual(['Dr. Jodie Rummer']);
    expect(result.currentMembers.map((m) => m.name)).toEqual([
      'Ada Postdoc',
      'Zoe Researcher',
    ]);
    expect(result.collaborators.map((m) => m.name)).toEqual(['Dr. Alex Collaborator']);
    expect(result.pastMembers.map((m) => m.name)).toEqual([
      'Ben Former',
      'Maya Alumni',
    ]);
  });

  it('does not mutate the input array', () => {
    const snapshot = sampleMembers.map((m) => m.name);
    partitionTeamMembers(sampleMembers);
    expect(sampleMembers.map((m) => m.name)).toEqual(snapshot);
  });
});
