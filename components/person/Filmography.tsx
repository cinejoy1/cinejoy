'use client';

import { useMemo, useState } from 'react';
import TmdbImage from '@/components/ui/TmdbImage';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { chipClass } from '@/components/ui/Chip';
import Rating from '@/components/ui/Rating';
import { tmdbImage } from '@/lib/images';
import { titleHref } from '@/lib/links';
import { ROLE_NAMES, type PersonRole } from '@/lib/person-roles';
import type { MediaType } from '@/lib/tmdb-types';

export interface FilmEntry {
  key: string;
  role: PersonRole;
  type: MediaType;
  id: number;
  title: string;
  year: string;
  date: string;
  poster: string;
  rating: number;
  votes: number;
  /** Characters or jobs. */
  parts: string[];
  genres: string[];
}

const PAGE = 24;
const SORTS = {
  newest: ['Newest first', (a: FilmEntry, b: FilmEntry) => (b.date || '9999').localeCompare(a.date || '9999')],
  votes: ['Best known', (a: FilmEntry, b: FilmEntry) => b.votes - a.votes],
  // One vote of 10 must not beat a film rated 8.7 by thousands.
  rating: ['Top rated', (a: FilmEntry, b: FilmEntry) => (b.votes >= 50 ? b.rating : 0) - (a.votes >= 50 ? a.rating : 0)],
} as const;

export default function Filmography({ entries, roles, start }: { entries: FilmEntry[]; roles: PersonRole[]; start: PersonRole }) {
  const [role, setRole] = useState(start);
  const [type, setType] = useState<MediaType | ''>('');
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState<keyof typeof SORTS>('newest');
  const [limit, setLimit] = useState(PAGE);

  const inRole = useMemo(() => entries.filter((entry) => entry.role === role), [entries, role]);
  const inType = inRole.filter((entry) => !type || entry.type === type);
  const genres = [...new Set(inType.flatMap((entry) => entry.genres))].sort();
  const found = inType.filter((entry) => !genre || entry.genres.includes(genre)).sort(SORTS[sort][1]);
  const count = (kind: MediaType) => inRole.filter((entry) => entry.type === kind).length;
  const change = (run: () => void) => {
    run();
    setLimit(PAGE);
  };

  return (
    <>
      {roles.length > 1 && (
        <div role="group" aria-label="Role" className="mb-4 flex flex-wrap gap-2">
          {roles.map((entry) => (
            <button key={entry} type="button" aria-pressed={entry === role} onClick={() => change(() => { setRole(entry); setType(''); setGenre(''); })} className={chipClass(entry === role)}>
              {ROLE_NAMES[entry]} ({entries.filter((film) => film.role === entry).length})
            </button>
          ))}
        </div>
      )}
      <div className="mb-5 grid grid-cols-2 gap-2.5 sm:flex">
        <select aria-label="Type" value={type} onChange={(event) => change(() => { setType(event.target.value as MediaType | ''); setGenre(''); })} className="field select">
          <option value="">Movies and TV</option>
          <option value="movie" disabled={!count('movie')}>Movies ({count('movie')})</option>
          <option value="tv" disabled={!count('tv')}>TV shows ({count('tv')})</option>
        </select>
        <select aria-label="Genre" value={genre} onChange={(event) => change(() => setGenre(event.target.value))} className="field select">
          <option value="">All genres</option>
          {genres.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select aria-label="Sort by" value={sort} onChange={(event) => change(() => setSort(event.target.value as keyof typeof SORTS))} className="field select max-sm:col-span-2 sm:ml-auto">
          {Object.entries(SORTS).map(([id, [name]]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>

      <p role="status" className="mb-3 text-sm text-soft">{found.length} {found.length === 1 ? 'title' : 'titles'}</p>
      <ul className="grid gap-x-8 md:grid-cols-2">
        {found.slice(0, limit).map((entry) => (
          <li key={entry.key} className="border-t border-line/70">
            <Link href={titleHref({ id: entry.id, title: entry.title }, entry.type)} prefetch={false} className="group flex items-center gap-4 py-3">
              <TmdbImage src={tmdbImage(entry.poster, 'w92')} alt="" width={46} height={69} className="h-[4.3125rem] w-[2.875rem] shrink-0 rounded object-cover" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-semibold group-hover:text-lime">{entry.title}</span>
                <span className="mt-0.5 line-clamp-1 text-sm text-soft">{[entry.type === 'tv' ? 'TV' : 'Movie', entry.parts.join(', ')].filter(Boolean).join(': ')}</span>
              </span>
              <span className="shrink-0 text-right text-sm">
                <span className="block text-soft">{entry.year || 'To be announced'}</span>
                <Rating value={entry.rating} votes={entry.votes} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {found.length > limit && <Button variant="secondary" onClick={() => setLimit(limit + PAGE * 2)} className="mt-6">Show more titles</Button>}
    </>
  );
}
