/**
 * Curated regional collaborators for /collaborators.
 * Keep this list hardcoded for display; refresh affiliations / Scholar IDs with:
 *   pnpm run sync-collaborators-scholar
 */
import catalog from '@/data/collaborators.json';

export interface CollaboratorPerson {
  /** Display name, including honorific when known */
  name: string;
  affiliation: string;
  /**
   * Public page the affiliation was checked against. The Scholar sync leaves the
   * affiliation alone when this is set.
   */
  affiliationSource?: string;
  /**
   * Map institutions this person is listed under: exact `university` values from
   * `data/collaborator-locations.ts`, taken only from what `affiliation` says.
   * Leave unset if it names no institution on the map.
   */
  institutions?: string[];
  /** Profile or Scholar URL (optional) */
  url?: string;
  /** Google Scholar user id when known */
  scholarId?: string;
}

export interface CollaboratorRegion {
  id: string;
  title: string;
  people: CollaboratorPerson[];
}

export interface CollaboratorsCatalog {
  /** ISO date of last Scholar-assisted refresh */
  updatedFromScholarAt: string | null;
  note: string;
  regions: CollaboratorRegion[];
}

export const collaboratorsCatalog = catalog as CollaboratorsCatalog;

export const getCollaboratorHref = (person: CollaboratorPerson): string | undefined => {
  if (person.url) return person.url;
  if (person.scholarId) {
    return `https://scholar.google.com/citations?user=${person.scholarId}`;
  }
  return undefined;
};

/** Curated collaborators assigned to a map institution, by its exact `university` name. */
export const getCollaboratorsForInstitution = (university: string): CollaboratorPerson[] =>
  collaboratorsCatalog.regions
    .flatMap((region) => region.people)
    .filter((person) => person.institutions?.includes(university));
