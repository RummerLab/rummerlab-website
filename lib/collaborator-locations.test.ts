import { describe, expect, it } from 'vitest';
import { collaboratorLocations } from '@/data/collaborator-locations';
import { collaboratorsCatalog, getCollaboratorsForInstitution } from '@/data/collaborators';
import { formatListedCount, groupLocationsByCountry } from '@/lib/collaborator-locations';

const location = (university: string, country: string) => ({
  university,
  country,
  lon: 0,
  lat: 0,
  n: 1,
});

describe('groupLocationsByCountry', () => {
  it('sorts countries and the institutions in each country by name', () => {
    const groups = groupLocationsByCountry([
      location('Zeta', 'Norway'),
      location('Beta', 'Australia'),
      location('Alpha', 'Norway'),
    ]);

    expect(
      groups.map(({ country, locations }) => [country, locations.map((l) => l.university)]),
    ).toEqual([
      ['Australia', ['Beta']],
      ['Norway', ['Alpha', 'Zeta']],
    ]);
  });

  it('lists every map point exactly once', () => {
    const listed = groupLocationsByCountry(collaboratorLocations).flatMap((g) => g.locations);

    expect(listed).toHaveLength(collaboratorLocations.length);
    expect(new Set(listed)).toEqual(new Set(collaboratorLocations));
  });
});

describe('collaborator institutions', () => {
  const people = collaboratorsCatalog.regions.flatMap((region) => region.people);
  const mapped = collaboratorLocations.map((location) => location.university);
  const namesAt = (university: string) =>
    getCollaboratorsForInstitution(university).map((person) => person.name);

  it('only uses institutions that are on the map, without repeats', () => {
    for (const person of people) {
      const institutions = person.institutions ?? [];

      expect(mapped, person.name).toEqual(expect.arrayContaining(institutions));
      expect(new Set(institutions).size, person.name).toBe(institutions.length);
    }
  });

  it('lists each person under their own institutions and no others', () => {
    for (const person of people) {
      const listedUnder = mapped.filter((university) => namesAt(university).includes(person.name));

      expect(listedUnder.sort(), person.name).toEqual([...(person.institutions ?? [])].sort());
    }
  });

  it('files each person under a region where they have an institution', () => {
    const regionByCountry: Record<string, string> = {
      Australia: 'oceania',
      'New Zealand': 'oceania',
      'French Polynesia': 'oceania',
      Canada: 'north-america',
      UK: 'europe',
      Norway: 'europe',
      France: 'europe',
      Denmark: 'europe',
      Germany: 'europe',
      Italy: 'europe',
      Portugal: 'europe',
      China: 'asia',
      'Hong Kong': 'asia',
      'United Arab Emirates': 'asia',
      USA: 'north-america',
    };

    for (const region of collaboratorsCatalog.regions) {
      for (const person of region.people) {
        if (!person.institutions) continue;
        const regions = collaboratorLocations
          .filter(({ university }) => person.institutions?.includes(university))
          .map(({ country }) => regionByCountry[country]);

        expect(regions, person.name).toContain(region.id);
      }
    }
  });

  it.each([
    ['Australian Institute of Marine Science', ['Bridie J.M. Allan', 'Connor Gervais']],
    [
      'South Australian Research and Development Institute',
      ['Dr. Alistair Cheal', 'Dr. Katharina Fabricius', 'Mark Meekan'],
    ],
    ['Hawaii Institute of Marine Biology', ['Prof. John Steffensen']],
    ['University of Hong Kong', ['Prof. David Randall']],
  ])('does not list people from elsewhere under %s', (university, others) => {
    for (const name of others) {
      expect(namesAt(university)).not.toContain(name);
    }
  });
});

describe('formatListedCount', () => {
  it('gives no number when nobody is named', () => {
    expect(formatListedCount(0)).toBeNull();
  });

  it('matches the singular and plural', () => {
    expect(formatListedCount(1)).toBe('1 collaborator listed');
    expect(formatListedCount(13)).toBe('13 collaborators listed');
  });
});
