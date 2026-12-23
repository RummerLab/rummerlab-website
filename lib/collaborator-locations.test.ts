import { describe, expect, it } from 'vitest';
import { collaboratorLocations } from '@/data/collaborator-locations';
import { groupLocationsByCountry } from '@/lib/collaborator-locations';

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
