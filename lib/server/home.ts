import 'server-only';
import type { MediaType, Movie } from '../tmdb-types';
import { truncate } from '../format';
import { genresFor, type Genre } from '../genres';
import { DAILY_TV } from './catalog';
import { railTitles } from '../rail-titles';
import { getTitles, getTitleSummary, TmdbError, today, type TmdbParams } from './tmdb';

/** One slide of the homepage hero. */
export interface FeaturedMovie {
  movie: Pick<Movie, 'id' | 'title' | 'overview' | 'poster_path' | 'backdrop_path' | 'vote_average' | 'vote_count' | 'release_date'>;
  genres: string[];
  runtime?: number;
  trailerKey: string | null;
}

async function getFeatured({ id, title, overview, poster_path, backdrop_path, vote_average, vote_count, release_date }: Movie): Promise<FeaturedMovie> {
  const details = await getTitleSummary('movie', id);
  return {
    movie: { id, title, overview: truncate(overview, 220), poster_path, backdrop_path, vote_average, vote_count, release_date },
    genres: (details?.genres || []).slice(0, 3).map(({ name }) => name),
    runtime: details?.runtime,
    trailerKey: details?.trailerKey ?? null,
  };
}

const TILE_SLUGS = ['action', 'comedy', 'thriller', 'science-fiction', 'horror', 'drama', 'romance', 'animation', 'crime', 'fantasy', 'mystery', 'documentary'];

/** A picture for every genre, taken from popular movies that belong to it. No picture is used twice. */
async function genreTiles(movies: Movie[]): Promise<{ genre: Genre; image: string | null }[]> {
  const used = new Set<number>();
  const tiles = TILE_SLUGS.map((slug) => {
    const genre = genresFor('movie').find((entry) => entry.slug === slug)!;
    // TMDB puts the main genre first, so look there before accepting any match.
    const free = movies.filter((movie) => !used.has(movie.id));
    const match = free.find((movie) => movie.genre_ids?.[0] === Number(genre.movie))
      || free.find((movie) => movie.genre_ids?.includes(Number(genre.movie)));
    if (match) used.add(match.id);
    return { genre, image: match?.backdrop_path || null };
  });
  // Genres that are rare among popular movies, such as documentaries, get their own lookup.
  return Promise.all(tiles.map(async (tile) => {
    if (tile.image) return tile;
    const found = await getTitles('movie', 'discover/movie', { with_genres: tile.genre.movie, sort_by: 'popularity.desc', include_adult: false, 'vote_count.gte': 500 });
    const match = found.find(({ id, genre_ids }) => !used.has(id) && genre_ids?.[0] === Number(tile.genre.movie)) || found.find(({ id }) => !used.has(id));
    if (match) used.add(match.id);
    return { ...tile, image: match?.backdrop_path || null };
  }));
}

/** Titles in the extra rows. The link next to the heading leads to the rest. */
const ROW_LENGTH = 14;
const NEW_TV_DAYS = 90;

export async function getHomeData() {
  // An empty row means that TMDB had a problem. Next.js then keeps the previous page.
  const row = async (type: MediaType, path: string, params?: TmdbParams) => {
    const titles = await getTitles(type, path, params);
    if (!titles.length) throw new TmdbError(0, path);
    return titles;
  };

  const since = new Date(Date.parse(today()) - NEW_TV_DAYS * 86_400_000).toISOString().slice(0, 10);
  const daily = DAILY_TV.split('|').map(Number);

  const [trending, popularTV, popular, topRated, weekMovies, weekTV, newTV] = await Promise.all([
    row('movie', 'trending/movie/day'),
    row('tv', 'discover/tv', { sort_by: 'popularity.desc', include_adult: false, without_genres: DAILY_TV, 'vote_count.gte': 300 }),
    row('movie', 'movie/popular'),
    row('movie', 'movie/top_rated'),
    row('movie', 'trending/movie/week'),
    row('tv', 'trending/tv/week'),
    row('tv', 'discover/tv', { sort_by: 'popularity.desc', include_adult: false, without_genres: DAILY_TV, 'first_air_date.gte': since, 'first_air_date.lte': today() }),
  ]);
  const featured = await Promise.all(trending.slice(0, 5).map(getFeatured));
  return {
    featured,
    trending: railTitles(trending),
    promo: trending.slice(5, 8),
    popularTV: railTitles(popularTV),
    topMovies: railTitles(weekMovies.slice(0, 10)),
    popularMovies: railTitles(popular.slice(0, ROW_LENGTH)),
    // News, talk shows and daily soaps are left out, as in the other TV rows.
    topTV: railTitles(weekTV.filter(({ genre_ids }) => !genre_ids?.some((id) => daily.includes(id))).slice(0, 10)),
    newTV: railTitles(newTV.slice(0, ROW_LENGTH)),
    genres: await genreTiles([...popular, ...topRated, ...trending]),
  };
}

/** Shared by the homepage and the Discover page. */
export async function getGenreTiles() {
  const pages = await Promise.all([getTitles('movie', 'movie/popular'), getTitles('movie', 'movie/top_rated')]);
  return genreTiles(pages.flat());
}
