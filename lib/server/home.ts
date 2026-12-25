import 'server-only';
import type { MediaType, Movie } from '../tmdb-types';
import { pickTrailer, truncate } from '../format';
import { getMovie, getTitles, type TmdbParams } from './tmdb';

/** A leading title on the homepage, with the details its slides show. */
export interface FeaturedMovie {
  movie: Movie;
  trailerKey: string | null;
  cast: { id: number; name: string; profile_path: string | null }[];
  crew: { id: number; name: string; job: string; profile_path: string | null }[];
}

const FEATURED_JOBS = ['Director', 'Writer', 'Producer', 'Screenplay', 'Story'];

async function getFeatured(card: Movie): Promise<FeaturedMovie> {
  const details = await getMovie(card.id);
  return {
    movie: { ...card, runtime: details?.item.runtime, genres: details?.item.genres },
    trailerKey: pickTrailer(details?.videos),
    cast: (details?.cast || []).slice(0, 5).map(({ id, name, profile_path }) => ({ id, name, profile_path })),
    crew: (details?.crew || [])
      .filter(({ job }) => FEATURED_JOBS.includes(job))
      .slice(0, 4)
      .map(({ id, name, job, profile_path }) => ({ id, name, job, profile_path })),
  };
}

export async function getHomeData() {
  // Shorter texts keep the page small; the full text is on the title's own page.
  const row = async (type: MediaType, path: string, params?: TmdbParams) =>
    (await getTitles(type, path, params)).map((title) => ({ ...title, overview: truncate(title.overview, 200) }));
  const genre = (id: number) => row('movie', 'discover/movie', { with_genres: id, sort_by: 'popularity.desc', include_adult: false });

  const [trending, popular, topRated, action, comedy, romance, trendingTV, popularTV, topRatedTV] = await Promise.all([
    row('movie', 'trending/movie/day'),
    row('movie', 'movie/popular'),
    row('movie', 'movie/top_rated'),
    genre(28),
    genre(35),
    genre(10749),
    row('tv', 'trending/tv/day'),
    row('tv', 'tv/popular'),
    row('tv', 'tv/top_rated'),
  ]);
  const featured = await Promise.all(trending.slice(0, 6).map(getFeatured));
  return { featured, rows: { trending, popular, topRated, action, comedy, romance, trendingTV, popularTV, topRatedTV } };
}

export type HomeRows = Awaited<ReturnType<typeof getHomeData>>['rows'];
