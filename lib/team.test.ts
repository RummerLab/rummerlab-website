import { describe, expect, it } from 'vitest';
import teamData from '@/data/team.json';
import { getMemberProfileLines, getMembersDueForReview, partitionTeamMembers } from '@/lib/team';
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

  it('keeps alumni who still collaborate under collaborators', () => {
    const member = makeMember({ name: 'Dr. Kai Graduate', role: 'Alumni collaborator' });
    const result = partitionTeamMembers([member]);

    expect(result.collaborators).toEqual([member]);
    expect(result.pastMembers).toEqual([]);
    expect(result.currentMembers).toEqual([]);
  });

  it('does not mutate the input array', () => {
    const snapshot = sampleMembers.map((m) => m.name);
    partitionTeamMembers(sampleMembers);
    expect(sampleMembers.map((m) => m.name)).toEqual(snapshot);
  });
});

describe('getMemberProfileLines', () => {
  const affiliation = (role: string) => ({
    institution: 'James Cook University',
    department: '',
    role,
    location: 'Australia',
  });

  it('keeps the title and role of someone who is still here', () => {
    const member = makeMember({
      name: 'Sam',
      role: 'PhD Candidate',
      title: 'Researcher',
      completed: { degree: 'MSc', year: '2023' },
    });

    expect(getMemberProfileLines(member, false)).toMatchObject({
      title: 'Researcher',
      role: 'PhD Candidate',
    });
  });

  it('drops a title that only repeats the role', () => {
    const member = makeMember({ name: 'Sam', role: 'Volunteer' });
    expect(getMemberProfileLines(member, false).title).toBeNull();
  });

  it.each([
    ['PhD Candidate', 'Former PhD Candidate'],
    ['Post-doc', 'Former Post-doc'],
    ['Volunteer', 'Former Volunteer'],
    ['Team Manager', 'Former Team Manager'],
    ['Undergraduate Researcher & Volunteer', 'Former Undergraduate Researcher & Volunteer'],
    ['Alumni', 'Former lab member'],
  ])('labels a past %s as "%s"', (role, expected) => {
    const member = makeMember({ name: 'Sam', role, title: 'Post-doctoral Researcher' });

    expect(getMemberProfileLines(member, true)).toMatchObject({ title: null, role: expected });
  });

  it('shows what a past member completed, with or without a year', () => {
    const withYear = makeMember({
      name: 'Sam',
      role: 'PhD Candidate',
      completed: { degree: 'PhD', year: '2023' },
    });
    const withoutYear = makeMember({
      name: 'Kim',
      role: 'Alumni',
      completed: { degree: 'MSc' },
    });

    expect(getMemberProfileLines(withYear, true).role).toBe('PhD, completed 2023');
    expect(getMemberProfileLines(withoutYear, true).role).toBe('MSc, completed');
  });

  it('drops the affiliation line for the position a past member no longer holds', () => {
    const member = makeMember({
      name: 'Sam',
      role: 'PhD Candidate',
      affiliations: [affiliation('PhD Candidate'), affiliation('Researcher')],
    });

    expect(getMemberProfileLines(member, true).affiliations).toEqual([affiliation('Researcher')]);
    expect(getMemberProfileLines(member, false).affiliations).toHaveLength(2);
  });
});

describe('getMembersDueForReview', () => {
  const now = new Date('2027-12-26T00:00:00Z');
  const getDueNames = (members: TeamMember[]) =>
    getMembersDueForReview(members, now).map((member) => member.name);

  it('returns current members last reviewed a year or more ago, or never', () => {
    expect(
      getDueNames([
        makeMember({ name: 'Ana Never', role: 'PhD Candidate' }),
        makeMember({ name: 'Ben Due', role: 'Volunteer', lastReviewed: '2026-12-26' }),
        makeMember({ name: 'Cat Recent', role: 'Volunteer', lastReviewed: '2026-12-27' }),
      ]),
    ).toEqual(['Ana Never', 'Ben Due']);
  });

  it('leaves out past members, collaborators, and the chief investigator', () => {
    expect(
      getDueNames([
        makeMember({ name: 'Past', role: 'Alumni' }),
        makeMember({ name: 'Partner', role: 'Partner Researcher' }),
        makeMember({ name: 'Lead', role: 'Chief Investigator' }),
      ]),
    ).toEqual([]);
  });
});

describe('team.json', () => {
  it('uses real YYYY-MM-DD dates for lastReviewed', () => {
    const dates = (teamData as TeamMember[]).flatMap(({ lastReviewed }) => lastReviewed ?? []);

    expect(dates.length).toBeGreaterThan(0);
    for (const date of dates) {
      expect(new Date(date).toISOString().slice(0, 10)).toBe(date);
    }
  });
});
