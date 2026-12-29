// Browser-side access to movie data through our own API (app/api/catalog).
import type { Page } from './tmdb-types';

export type CatalogParams = Record<string, string | number | null | undefined>;

export class CatalogError extends Error {
  constructor(readonly status: number) {
    super(
      status === 429
        ? 'Too many requests right now. Please wait a moment and try again.'
        : 'Movie data could not be loaded. Please check your connection and try again.',
    );
    this.name = 'CatalogError';
  }
}

/** "  Dune  PART two" and "dune part two" are the same search, so they share one cache entry. */
export const normalizeSearch = (text: string) => text.trim().replace(/\s+/g, ' ').toLowerCase();

// "28,12" and "12,28" ask for the same titles. "," means all of them, "|" any of them.
const sortIds = (ids: string) => {
  const mark = ids.includes('|') ? '|' : ',';
  return ids.includes('|') && ids.includes(',') ? ids : ids.split(mark).sort((a, b) => Number(a) - Number(b)).join(mark);
};

/**
 * The one way to write a request: fixed order, small letters, and nothing that is the default.
 * The API redirects every other way to this one, so equal requests share one cache entry.
 */
export function catalogQuery(params: CatalogParams): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    const text = String(value);
    if (name === 'page' && text === '1') continue;
    query.set(name, name === 'query' ? normalizeSearch(text) : name === 'with_genres' || name === 'with_keywords' ? sortIds(text) : text);
  }
  query.sort();
  return query.toString();
}

export async function catalogGet<T>(path: string, params: CatalogParams = {}, signal?: AbortSignal): Promise<T> {
  const query = catalogQuery(params);
  let res: Response;
  try {
    res = await fetch(`/api/catalog/${path}${query && `?${query}`}`, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CatalogError(0);
  }
  if (!res.ok) throw new CatalogError(res.status);
  return res.json() as Promise<T>;
}

export type { Page };
