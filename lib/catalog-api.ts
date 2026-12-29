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

export async function catalogGet<T>(path: string, params: CatalogParams = {}, signal?: AbortSignal): Promise<T> {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(name, name === 'query' ? normalizeSearch(String(value)) : String(value));
  }
  // A fixed order gives identical requests identical cache entries.
  query.sort();
  const suffix = query.size ? `?${query}` : '';
  let res: Response;
  try {
    res = await fetch(`/api/catalog/${path}${suffix}`, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new CatalogError(0);
  }
  if (!res.ok) throw new CatalogError(res.status);
  return res.json() as Promise<T>;
}

export type { Page };
