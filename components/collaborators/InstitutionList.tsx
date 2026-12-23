import type { CollaboratorLocation } from '@/data/collaborator-locations';
import { getCollaboratorsForInstitution } from '@/data/collaborators';
import { groupLocationsByCountry } from '@/lib/collaborator-locations';

interface InstitutionListProps {
  locations: readonly CollaboratorLocation[];
  onSelect: (location: CollaboratorLocation) => void;
  defaultOpen?: boolean;
}

/** The map's points as buttons, for keyboard and screen reader users and browsers without the map. */
export const InstitutionList = ({ locations, onSelect, defaultOpen }: InstitutionListProps) => (
  <details
    open={defaultOpen || undefined}
    className="mt-8 border-y border-gray-200 dark:border-gray-800"
  >
    <summary className="cursor-pointer py-3 font-semibold text-lagoon-700 hover:text-lagoon-900 dark:text-lagoon-300 dark:hover:text-lagoon-100">
      Browse all {locations.length} map institutions by country
    </summary>
    <div className="gap-x-12 pt-4 sm:columns-2 lg:columns-3">
      {groupLocationsByCountry(locations).map((group) => (
        <div key={group.country} className="break-inside-avoid pb-6">
          <h3 className="break-after-avoid border-b border-gray-300 pb-2 font-bold text-gray-900 dark:border-gray-700 dark:text-white">
            {group.country}
          </h3>
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {group.locations.map((location) => {
              const count = getCollaboratorsForInstitution(location.university).length;

              return (
                <li key={location.university}>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => onSelect(location)}
                    className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 py-2 text-left text-gray-800 hover:text-lagoon-700 dark:text-gray-200 dark:hover:text-lagoon-300"
                  >
                    <span>{location.university}</span>
                    {count > 0 && (
                      <span className="text-sm tabular-nums text-muted">
                        {count}
                        <span className="sr-only">
                          {' '}
                          collaborator{count === 1 ? '' : 's'} listed
                        </span>
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  </details>
);
