'use server';

import { buildFilters, isKnownAnswer, type Answer, type MatchFilters } from '@/lib/match';
import { toCard, tmdb, today } from '@/lib/server/tmdb';
import type { Movie, Page } from '@/lib/tmdb-types';

export interface MatchResult {
  movies: Movie[];
  /** True when nothing fitted every answer and length or era were left out. */
  relaxed: boolean;
}

const WANTED = 20;
const MAX_PAGES = 4;

async function findMovies(filters: MatchFilters, excluded: Set<number>): Promise<Movie[]> {
  const found: Movie[] = [];
  for (let page = 1; page <= MAX_PAGES && found.length < WANTED; page++) {
    const data = await tmdb<Page<Movie>>('discover/movie', {
      language: 'en-US',
      include_adult: false,
      sort_by: 'popularity.desc',
      'vote_count.gte': 300,
      with_genres: filters.genre,
      'primary_release_date.gte': filters.yearMin && `${filters.yearMin}-01-01`,
      'primary_release_date.lte': filters.yearMax ? `${filters.yearMax}-12-31` : today(),
      'with_runtime.gte': filters.runtimeMin,
      'with_runtime.lte': filters.runtimeMax,
      page,
    });
    found.push(...data.results.filter((movie) => movie.poster_path && !excluded.has(movie.id)).map((movie) => toCard(movie, 'movie')));
    if (page >= data.total_pages) break;
  }
  return found;
}

function score(movie: Movie, filters: MatchFilters): number {
  const fits = filters.boosts.filter((id) => movie.genre_ids?.includes(id)).length;
  const older = filters.preferOlder && Number(movie.release_date.slice(0, 4)) < 2005 ? 1 : 0;
  // A little chance, so the same answers do not always give the same order.
  return fits * 2 + older * 2 + movie.vote_average / 2 + Math.random();
}

/** Returns null when the movie data could not be loaded. */
export async function matchMovies(answers: Answer[], excludedIds: number[]): Promise<MatchResult | null> {
  // Server actions can be called by anyone, so the input is checked here.
  if (!Array.isArray(answers) || !Array.isArray(excludedIds)) return { movies: [], relaxed: false };
  const filters = buildFilters(answers.slice(0, 200).filter(isKnownAnswer));
  const excluded = new Set(excludedIds.slice(0, 5000).filter(Number.isInteger));

  try {
    let movies = await findMovies(filters, excluded);
    const relaxed = movies.length === 0;
    if (relaxed) movies = await findMovies({ ...filters, runtimeMin: null, runtimeMax: null }, excluded);
    if (movies.length === 0) movies = await findMovies({ ...filters, runtimeMin: null, runtimeMax: null, yearMin: null, yearMax: null }, excluded);
    const ranked = movies
      .map((movie) => ({ movie, points: score(movie, filters) }))
      .sort((a, b) => b.points - a.points)
      .slice(0, WANTED)
      .map(({ movie }) => movie);
    return { movies: ranked, relaxed: relaxed && ranked.length > 0 };
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Movie match failed');
    return null;
  }
}
