// All TMDB traffic goes through this file. The "server-only" import makes the
// build fail if a client component ever imports it, so the key cannot leak.
import 'server-only';
import { cache } from 'react';
import type {
  Cast, Crew, Keyword, MediaImage, MediaType, Movie, Page, Review, TitleDetails, TitleSummary, TVShow, Video,
} from '../tmdb-types';
import { pickTrailer } from '../format';

const BASE_URL = 'https://api.themoviedb.org/3';
const TIMEOUT_MS = 5000;
const MAX_ATTEMPTS = 2;

const HOUR = 3600;
export const DAY = 86400;

/** How long an answer may be reused, in seconds. The only place that decides this. */
export function ttlFor(path: string): number {
  if (/^(search\/)?keyword|^(genre|configuration)\b/.test(path)) return 30 * DAY;
  if (/^(discover|trending)\/|^(movie|tv)\/(popular|top_rated|now_playing|upcoming)$/.test(path)) return DAY;
  if (path.startsWith('search/')) return DAY;
  return 14 * DAY; // Details of one title, season or person.
}

// Part of every cache key, so no stored answer can be used for longer than 180 days.
// TMDB's terms allow six months.
const cachePeriod = () => String(Math.floor(Date.now() / (180 * DAY * 1000)));

export type TmdbParams = Record<string, string | number | boolean | null | undefined>;

export class TmdbError extends Error {
  constructor(
    /** HTTP status from TMDB, or 0 when it could not be reached. */
    readonly status: number,
    path: string,
  ) {
    // The path never contains the key, so this message is safe to log.
    super(`TMDB request failed (${status || 'no response'}): ${path}`);
    this.name = 'TmdbError';
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** False for an answer that cannot be right, such as this week's trending titles without any title. */
function isUsable(path: string, search: string, data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  const { id, results } = data as { id?: unknown; results?: unknown };
  if (!/^(discover|trending|search)\/|^(movie|tv)\/[a-z_]+$/.test(path)) return Boolean(id);
  if (!Array.isArray(results)) return false;
  const page = new URLSearchParams(search).get('page') || '1';
  // Searches and filters can really have no results.
  return results.length > 0 || page !== '1' || /^(discover|search)\//.test(path);
}

/** Equal requests get equal cache entries, whatever the order of their parameters. */
export function tmdb<T>(path: string, params: TmdbParams = {}, revalidate = ttlFor(path)): Promise<T> {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(name, String(value));
  }
  query.sort();
  return request(path, query.toString(), revalidate) as Promise<T>;
}

// cache() shares one answer between all parts of a page. Next.js stores only answers with
// status 200. When a stored answer is due for renewal and TMDB fails, the error below makes
// Next.js keep the page or answer it already has.
const request = cache(async (path: string, search: string, revalidate: number): Promise<unknown> => {
  const key = process.env.TMDB_API_KEY;
  if (!key) throw new Error('TMDB_API_KEY is not set. See .env.example.');

  const query = new URLSearchParams(search);
  // v4 tokens are JWTs and are sent as a header. v3 keys go in the query.
  const headers: Record<string, string> = { Accept: 'application/json', 'X-Cache-Period': cachePeriod() };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  else query.set('api_key', key);

  let status = 0;
  // Next.js has already stored an answer with status 200, even an unusable one.
  // This makes the next try, and those of the next hours, ask TMDB again.
  let again = '';
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let retryAfter = 0;
    try {
      const res = await fetch(`${BASE_URL}/${path}?${query}`, {
        headers: again ? { ...headers, 'X-Cache-Again': again } : headers,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        next: { revalidate },
      });
      if (res.ok) {
        const data: unknown = await res.json();
        if (isUsable(path, search, data)) return data;
        again = String(Math.floor(Date.now() / (HOUR * 1000)));
      }
      status = res.ok ? 0 : res.status;
      retryAfter = Number(res.headers.get('retry-after')) || 0;
    } catch {
      status = 0;
    }
    const canRetry = status === 0 || status === 429 || status >= 500;
    if (!canRetry || attempt === MAX_ATTEMPTS) break;
    await wait(Math.min(retryAfter * 1000 || 300 * attempt, 2000));
  }
  throw new TmdbError(status, path);
});

/** Like tmdb(), but returns null when TMDB says the item does not exist. */
export async function tmdbOrNull<T>(path: string, params?: TmdbParams, revalidate?: number): Promise<T | null> {
  try {
    return await tmdb<T>(path, params, revalidate);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) return null;
    throw error;
  }
}

/* ------------------------------------------------------------------ */
/* Titles                                                              */
/* ------------------------------------------------------------------ */

interface DetailExtras {
  credits?: { cast?: Cast[]; crew?: Crew[] };
  videos?: { results?: Video[] };
  images?: { backdrops?: MediaImage[]; posters?: MediaImage[] };
  recommendations?: { results?: Movie[] };
  similar?: { results?: Movie[] };
  reviews?: Page<Review>;
}

const APPEND = 'credits,videos,keywords,similar,recommendations,reviews,images';

/** TMDB TV results use `name`; give them the `title` fields the cards expect. */
export function toCard(item: Movie, type: MediaType): Movie {
  return {
    id: item.id,
    title: item.title || item.name || '',
    poster_path: item.poster_path,
    backdrop_path: item.backdrop_path,
    vote_average: item.vote_average ?? 0,
    vote_count: item.vote_count ?? 0,
    release_date: item.release_date || item.first_air_date || '',
    overview: item.overview || '',
    genre_ids: item.genre_ids,
    original_language: item.original_language,
    media_type: type,
  };
}

// Shown on title pages, in this order.
const CREW_JOBS = [
  'Director', 'Writer', 'Screenplay', 'Story', 'Novel', 'Original Music Composer', 'Director of Photography', 'Editor',
  'Producer', 'Executive Producer', 'Production Design', 'Costume Design',
];

function pickCrew(crew: Crew[] = []): Crew[] {
  const seen = new Set<string>();
  return crew
    .filter(({ id, job }) => CREW_JOBS.includes(job) && !seen.has(`${id}-${job}`) && seen.add(`${id}-${job}`))
    .sort((a, b) => CREW_JOBS.indexOf(a.job) - CREW_JOBS.indexOf(b.job));
}

const slimReview = ({ id, author, author_details, content, created_at }: Review): Review => ({
  id, author, author_details: { avatar_path: author_details.avatar_path, rating: author_details.rating }, content, created_at,
});

function splitDetails<T extends DetailExtras>(data: T, type: MediaType, keywords: Keyword[]): TitleDetails<T> {
  const { credits, videos, images, recommendations, similar, reviews, ...item } = data;
  const seen = new Set<number>();
  const cards = (entries: Movie[] = []) => entries
    .filter((entry) => entry.poster_path && !seen.has(entry.id) && seen.add(entry.id))
    .map((entry) => ({ ...toCard(entry, type), overview: '' }));
  return {
    item: item as T,
    // Only what the page shows: these parts are also sent to the browser as data.
    cast: (credits?.cast || []).slice(0, 18).map(({ id, name, character, profile_path, known_for_department }) => ({ id, name, character, profile_path, known_for_department })),
    crew: pickCrew(credits?.crew),
    videos: (videos?.results || []).filter((video) => video.site === 'YouTube'),
    keywords,
    images: { backdrops: (images?.backdrops || []).slice(0, 10).map(({ file_path }) => ({ file_path })) },
    related: cards(recommendations?.results),
    similar: cards(similar?.results),
    reviews: {
      page: 1, total_pages: reviews?.total_pages || 0, total_results: reviews?.total_results || 0,
      results: (reviews?.results || []).slice(0, 2).map(slimReview),
    },
  };
}

// cache() shares one result between generateMetadata and the page itself.
export const getMovie = cache(async (id: number): Promise<TitleDetails<Movie> | null> => {
  const data = await tmdbOrNull<Movie & DetailExtras & { keywords?: { keywords?: Keyword[] } }>(
    `movie/${id}`,
    { language: 'en-US', append_to_response: APPEND, include_image_language: 'en,null' },
  );
  if (!data) return null;
  const { keywords, ...rest } = data;
  return splitDetails(rest, 'movie', keywords?.keywords || []);
});

export const getTVShow = cache(async (id: number): Promise<TitleDetails<TVShow> | null> => {
  const data = await tmdbOrNull<TVShow & DetailExtras & { keywords?: { results?: Keyword[] } }>(
    `tv/${id}`,
    { language: 'en-US', append_to_response: APPEND, include_image_language: 'en,null' },
  );
  if (!data) return null;
  const { keywords, ...rest } = data;
  const [created_by, seasons] = [await withDepartment(rest.created_by, rest.credits), rest.seasons?.map(
    ({ name, overview, poster_path, season_number, episode_count, air_date }) => ({ name, overview, poster_path, season_number, episode_count, air_date }),
  )];
  return splitDetails({ ...rest, created_by, seasons }, 'tv', keywords?.results || []);
});

/**
 * The address of a person depends on what they are best known for. TMDB leaves that out for the
 * creators of a show, so it is taken from the credits or asked for, once per person.
 */
async function withDepartment(creators: TVShow['created_by'] = [], credits: DetailExtras['credits']): Promise<TVShow['created_by']> {
  const people = [...(credits?.cast || []), ...(credits?.crew || [])];
  return Promise.all(creators.slice(0, 4).map(async ({ id, name }) => {
    const known = people.find((person) => person.id === id)
      // Without an answer the link still works: the person page corrects the address.
      || await tmdbOrNull<{ known_for_department?: string }>(`person/${id}`, { language: 'en-US' }).catch(() => null);
    return { id, name, known_for_department: known?.known_for_department };
  }));
}

/** Short details for list entries: one request per title, trailer included. */
export async function getTitleSummary(type: MediaType, id: number): Promise<TitleSummary | null> {
  const data = await tmdbOrNull<Movie & { episode_run_time?: number[]; videos?: { results?: Video[] } }>(
    `${type}/${id}`,
    { language: 'en-US', append_to_response: 'videos' },
  );
  if (!data) return null;
  return {
    ...toCard(data, type),
    genres: data.genres,
    runtime: data.runtime || data.episode_run_time?.[0],
    status: data.status,
    trailerKey: pickTrailer(data.videos?.results),
  };
}

export async function getTitles(type: MediaType, path: string, params: TmdbParams = {}, revalidate?: number): Promise<Movie[]> {
  const data = await tmdb<Page<Movie>>(path, { language: 'en-US', ...params }, revalidate);
  return data.results
    .filter((item) => item.poster_path && item.backdrop_path)
    .map((item) => toCard(item, type));
}

/** Date in the YYYY-MM-DD form TMDB uses. */
export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Backdrop of the most popular title this week, used behind the list and blog headers. */
export async function getHeaderImage(): Promise<string | null> {
  try {
    const [top] = await getTitles('movie', 'trending/movie/week');
    return top ? `https://image.tmdb.org/t/p/w1280${top.backdrop_path}` : null;
  } catch {
    return null; // Only decoration: the page works without it.
  }
}

/** Runs one lookup per entry, a few at a time, to stay below TMDB's rate limit. */
export async function mapInBatches<T, R>(entries: T[], run: (entry: T) => Promise<R>, size = 15): Promise<R[]> {
  const results: R[] = [];
  for (let start = 0; start < entries.length; start += size) {
    results.push(...(await Promise.all(entries.slice(start, start + size).map(run))));
  }
  return results;
}
