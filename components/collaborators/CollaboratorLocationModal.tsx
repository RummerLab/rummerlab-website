'use client';

import { useId } from 'react';
import { ModalDialog } from '@/components/ui/ModalDialog';
import {
  getCollaboratorHref,
  getCollaboratorsForInstitution,
  type CollaboratorPerson,
} from '@/data/collaborators';
import type { CollaboratorLocation } from '@/data/collaborator-locations';
import { formatListedCount } from '@/lib/collaborator-locations';

interface CollaboratorLocationModalProps {
  location: CollaboratorLocation;
  isOpen: boolean;
  onClose: () => void;
}

export function CollaboratorLocationModal({
  location,
  isOpen,
  onClose,
}: CollaboratorLocationModalProps) {
  const titleId = useId();
  const people = getCollaboratorsForInstitution(location.university);
  const listed = formatListedCount(people.length);

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      ariaLabelledBy={titleId}
      className="max-h-[90dvh] w-[min(calc(100%-2rem),32rem)] overflow-y-auto rounded-2xl border border-gray-200/60 bg-surface-elevated p-6 shadow-2xl dark:border-gray-700/60 sm:p-8"
    >
      <div className="relative">
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="absolute -right-3 -top-3 rounded-lg p-3 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lagoon-500 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
          aria-label={`Close ${location.university} details`}
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="pr-8">
          <h2
            id={titleId}
            className="text-xl font-bold text-gray-900 dark:text-gray-100 sm:text-2xl"
          >
            {location.university}
          </h2>
          <p className="mt-1 text-lagoon-600 dark:text-lagoon-400">{location.country}</p>
          {listed && <p className="mt-3 text-sm text-muted">{listed} at this institution</p>}
        </div>

        {people.length > 0 ? (
          <div className="mt-6 border-t border-gray-200 pt-4 dark:border-gray-700">
            <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
              Collaborators
            </h3>
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {people.map((person) => (
                <CollaboratorModalPerson key={`${person.name}-${person.affiliation}`} person={person} />
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-6 text-sm text-muted">
            No one is listed by name for this institution yet. See the regional collaborator lists
            below for people linked with this network.
          </p>
        )}
      </div>
    </ModalDialog>
  );
}

const CollaboratorModalPerson = ({ person }: { person: CollaboratorPerson }) => {
  const href = getCollaboratorHref(person);

  return (
    <li className="py-3 last:pb-0">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-lagoon-600 hover:text-lagoon-800 dark:text-lagoon-400 dark:hover:text-lagoon-300"
        >
          {person.name}
        </a>
      ) : (
        <span className="font-medium text-gray-900 dark:text-gray-100">{person.name}</span>
      )}
      <p className="mt-1 text-sm text-muted">{person.affiliation}</p>
    </li>
  );
};
