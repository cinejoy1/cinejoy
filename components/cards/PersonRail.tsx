'use client';

import PersonCard from '@/components/cards/PersonCard';
import Rail from '@/components/ui/Rail';
import type { Cast } from '@/lib/tmdb-types';

export type RailPerson = Pick<Cast, 'id' | 'name' | 'character' | 'profile_path' | 'known_for_department'>;

/** The cast of a title. A client component for the same reason as TitleRail. */
export default function PersonRail({ label, people }: { label: string; people: RailPerson[] }) {
  return (
    <Rail label={label}>
      {people.map((person) => <li key={person.id} className="w-28 sm:w-32"><PersonCard person={person} detail={person.character} sizes="128px" /></li>)}
    </Rail>
  );
}
