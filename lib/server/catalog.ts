import 'server-only';
import { buildSources, feedKey, readFilters, type BrowseScope, type FeedItem, type FeedSource } from '../browse';
import type { FirstPages } from '../title-feed';
import { normalizeSearch } from '../catalog-api';
import type { Page } from '../tmdb-types';
import { tmdb, TmdbError, today, type TmdbParams } from './tmdb';

// Fewer votes than this and a perfect 10 usually means one person voted.
const MIN_VOTES = { movie: 300, tv: 200 };

/** Daily news, soaps and talk shows. They fill the top of TMDB's popularity order without being what visitors look for. */
export const DAILY_TV = '10763|10766|10767';

/** One catalog lookup with our fixed rules added. Used by the API and by the pages themselves. */
export function fetchCatalog<T = unknown>(path: string, params: TmdbParams): Promise<T> {
  const query: TmdbParams = { language: 'en-US', ...params };
  if (query.query) query.query = normalizeSearch(String(query.query));
  if (path.startsWith('discover/') || path.startsWith('search/')) query.include_adult = false;
  if (path.startsWith('discover/')) {
    const type = path === 'discover/tv' ? 'tv' : 'movie';
    const dateField = type === 'tv' ? 'first_air_date' : 'primary_release_date';
    const sort = String(query.sort_by || '');
    // They still appear when the visitor chooses their genre, a theme or another order.
    if (type === 'tv' && sort === 'popularity.desc' && !query.with_genres && !query.with_keywords) query.without_genres = DAILY_TV;
    // "Top rated" needs a minimum number of votes; date sorts skip unreleased titles.
    if (sort.startsWith(dateField)) {
      query[`${dateField}.lte`] = today();
      query['vote_count.gte'] = 5;
    }
    if (sort.startsWith('vote_average') || query['vote_average.gte']) query['vote_count.gte'] = MIN_VOTES[type];
  }
  return tmdb<T>(path, query);
}

// Only what a card needs. It keeps the page small.
function slim({ page, total_pages, total_results, results }: Page<FeedItem>): Page<FeedItem> {
  return {
    page, total_pages, total_results,
    results: results.map(({ id, title, name, poster_path, vote_average, release_date, first_air_date, genre_ids, media_type, popularity, original_language }) => ({
      id, title, name, poster_path, vote_average, release_date, first_air_date, genre_ids, media_type, popularity, original_language,
    })),
  };
}

/**
 * First page of results without filters, so the titles are in the HTML. A failure is
 * not caught: Next.js then keeps the previous page instead of storing an empty one.
 */
export async function getFirstPages(scope: BrowseScope): Promise<FirstPages> {
  const filters = readFilters(new URLSearchParams(), scope);
  const sources: FeedSource[] = buildSources(scope, filters);
  const pages = await Promise.all(sources.map(({ path, params }) => fetchCatalog<Page<FeedItem>>(path, { ...params, page: 1 })));
  // Only a theme can really have no titles. Anything else means that TMDB had a problem.
  if (!scope.keywordId && !pages.some(({ results }) => results.length)) throw new TmdbError(0, sources[0]?.path || 'discover');
  return { key: feedKey(sources, filters.sort), pages: pages.map(slim) };
}
