import type { CollaboratorLocation } from '@/data/collaborator-locations';

export interface CountryLocations {
  country: string;
  locations: CollaboratorLocation[];
}

/** Group map points by country, with countries and institutions in alphabetical order. */
export const groupLocationsByCountry = (
  locations: readonly CollaboratorLocation[],
): CountryLocations[] => {
  const groups = new Map<string, CollaboratorLocation[]>();

  for (const location of locations) {
    const group = groups.get(location.country);
    if (group) {
      group.push(location);
    } else {
      groups.set(location.country, [location]);
    }
  }

  return [...groups]
    .sort(([a], [b]) => a.localeCompare(b, 'en'))
    .map(([country, group]) => ({
      country,
      locations: group.sort((a, b) => a.university.localeCompare(b.university, 'en')),
    }));
};

/** Wording for the number of people named at an institution, or null when nobody is. */
export const formatListedCount = (count: number): string | null =>
  count > 0 ? `${count} collaborator${count === 1 ? '' : 's'} listed` : null;
