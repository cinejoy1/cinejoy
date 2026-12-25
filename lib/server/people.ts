import 'server-only';
import { cache } from 'react';
import type { Movie, Person } from '../tmdb-types';
import { DAY, tmdbOrNull, toCard } from './tmdb';

export interface PersonDetails extends Person {
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  gender: number;
  popularity: number;
  also_known_as: string[];
  homepage?: string | null;
  imdb_id?: string | null;
}

export interface Credit extends Movie {
  character?: string;
  job?: string;
}

interface RawCredits {
  cast?: Credit[];
  crew?: Credit[];
}

export const getPerson = cache(
  async (id: number): Promise<{ person: PersonDetails; movies: Credit[]; shows: Credit[] } | null> => {
    const data = await tmdbOrNull<PersonDetails & { movie_credits?: RawCredits; tv_credits?: RawCredits }>(
      `person/${id}`,
      { language: 'en-US', append_to_response: 'movie_credits,tv_credits' },
      DAY,
    );
    if (!data) return null;
    const { movie_credits, tv_credits, ...person } = data;
    return { person, movies: mergeCredits(movie_credits, 'movie'), shows: mergeCredits(tv_credits, 'tv') };
  },
);

/** One entry per title and role. The same person can have several jobs on one title. */
function mergeCredits(credits: RawCredits | undefined, type: 'movie' | 'tv'): Credit[] {
  const seen = new Set<string>();
  const all = [
    ...(credits?.cast || []).map((entry) => ({ ...toCard(entry, type), character: entry.character })),
    ...(credits?.crew || []).map((entry) => ({ ...toCard(entry, type), job: entry.job })),
  ];
  return all.filter((entry: Credit) => {
    const key = `${entry.id}|${entry.job ?? ''}|${entry.character ?? ''}`;
    if (!entry.poster_path || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
