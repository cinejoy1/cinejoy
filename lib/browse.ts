// Filters of the browsing pages: how they appear in the address, and which
// catalog requests they become. Used by the server for the first page of results
// and by the browser for everything after it, so both always agree.
import { findGenre, type Genre } from './genres';
import { yearOf } from './format';
import type { CatalogParams } from './catalog-api';
import type { MediaType, TitleCard } from './tmdb-types';

export type BrowseType = MediaType | 'all';
export type FeedSort = 'relevance' | 'popularity' | 'trending' | 'rating' | 'newest' | 'oldest' | 'revenue';

export interface FeedItem extends TitleCard {
  media_type: MediaType | 'person';
  popularity?: number;
  original_language?: string;
  profile_path?: string | null;
  known_for_department?: string;
}

export interface FeedSource {
  path: string;
  /** null when each result says for itself what it is. */
  type: MediaType | null;
  params: CatalogParams;
}

export interface Filters {
  type: BrowseType;
  sort: FeedSort;
  genre: string;
  year: string;
  rating: string;
  lang: string;
  q: string;
}

/** What a page fixes and the visitor cannot change. */
export interface BrowseScope {
  /** Fixed for the movie and TV pages. "all" lets the visitor choose. */
  type: BrowseType;
  genre?: Genre;
  keywordId?: number;
  /** A person search has no filters. */
  people?: boolean;
}

export const SORT_NAMES: Record<FeedSort, string> = {
  relevance: 'Best match',
  popularity: 'Most popular',
  trending: 'Trending this week',
  rating: 'Top rated',
  newest: 'Newest first',
  oldest: 'Oldest first',
  revenue: 'Highest revenue',
};

export const LANGUAGES = [
  { id: 'en', name: 'English' }, { id: 'es', name: 'Spanish' }, { id: 'fr', name: 'French' },
  { id: 'ja', name: 'Japanese' }, { id: 'ko', name: 'Korean' }, { id: 'it', name: 'Italian' },
  { id: 'de', name: 'German' }, { id: 'zh', name: 'Chinese' }, { id: 'hi', name: 'Hindi' },
];

export const RATINGS = ['5', '6', '7', '8'];

/** Orders offered for the current view. A text search can only be ordered after loading. */
export function sortsFor(scope: BrowseScope, filters: Pick<Filters, 'type' | 'q'>): FeedSort[] {
  if (filters.q) return ['relevance', 'popularity', 'rating', 'newest', 'oldest'];
  return [
    'popularity',
    // TMDB cannot limit its trending list to a theme.
    ...(scope.keywordId ? [] : ['trending' as const]),
    'rating', 'newest', 'oldest',
    ...(filters.type === 'tv' ? [] : ['revenue' as const]),
  ];
}

/** Reads the filters from the address. Anything unknown is ignored. */
export function readFilters(params: { get(name: string): string | null }, scope: BrowseScope, query = ''): Filters {
  const pick = (name: string, valid: (value: string) => boolean) => {
    const value = params.get(name) || '';
    return valid(value) ? value : '';
  };
  const type = scope.type === 'all' ? ((pick('type', (v) => v === 'movie' || v === 'tv') || 'all') as BrowseType) : scope.type;
  const q = query || (params.get('q') || '').trim().slice(0, 100);
  const sorts = sortsFor(scope, { type, q });
  return {
    type,
    q,
    sort: (pick('sort', (v) => sorts.includes(v as FeedSort)) || sorts[0]) as FeedSort,
    genre: scope.genre ? '' : pick('genre', (v) => Boolean(findGenre(v))),
    year: pick('year', (v) => /^(19|20)\d\d$/.test(v)),
    rating: pick('rating', (v) => RATINGS.includes(v)),
    lang: pick('lang', (v) => LANGUAGES.some(({ id }) => id === v)),
  };
}

/** The address for a set of filters. Default values are left out. */
export function filterQuery(filters: Filters, scope: BrowseScope, keepSearch = true): string {
  const params = new URLSearchParams();
  if (keepSearch && filters.q) params.set('q', filters.q);
  if (scope.type === 'all' && filters.type !== 'all') params.set('type', filters.type);
  if (filters.genre) params.set('genre', filters.genre);
  if (filters.year) params.set('year', filters.year);
  if (filters.rating) params.set('rating', filters.rating);
  if (filters.lang) params.set('lang', filters.lang);
  if (filters.sort !== sortsFor(scope, filters)[0]) params.set('sort', filters.sort);
  const text = params.toString();
  return text ? `?${text}` : '';
}

function sortParam(sort: FeedSort, type: MediaType): string {
  const date = type === 'tv' ? 'first_air_date' : 'primary_release_date';
  if (sort === 'rating') return 'vote_average.desc';
  if (sort === 'revenue') return 'revenue.desc';
  if (sort === 'newest') return `${date}.desc`;
  if (sort === 'oldest') return `${date}.asc`;
  return 'popularity.desc';
}

/** True when TMDB cannot apply the filters, so they are applied to the loaded results. */
export function filtersAfterLoading(filters: Filters): boolean {
  return Boolean(filters.q) || filters.sort === 'trending';
}

export function buildSources(scope: BrowseScope, filters: Filters): FeedSource[] {
  const { q, type } = filters;
  if (q && scope.people) return [{ path: 'search/person', type: null, params: { query: q } }];
  if (q) {
    return type === 'all'
      ? [{ path: 'search/multi', type: null, params: { query: q } }]
      : [{ path: `search/${type}`, type, params: { query: q } }];
  }
  if (filters.sort === 'trending') return [{ path: `trending/${type}/week`, type: type === 'all' ? null : type, params: {} }];

  const picked = findGenre(filters.genre);
  const types: MediaType[] = type === 'all' ? ['movie', 'tv'] : [type];
  return types.flatMap((kind) => {
    if (kind === 'tv' && filters.sort === 'revenue') return [];
    // A genre that does not exist for this type has no results in it.
    const wanted = [scope.genre, picked].filter((entry) => entry !== undefined).map((entry) => entry[kind]);
    if (wanted.includes(null)) return [];
    return [{
      path: `discover/${kind}`,
      type: kind,
      params: {
        sort_by: sortParam(filters.sort, kind),
        with_genres: [...new Set(wanted)].join(','),
        with_keywords: scope.keywordId,
        with_original_language: filters.lang,
        'vote_average.gte': filters.rating,
        [kind === 'tv' ? 'first_air_date_year' : 'primary_release_year']: filters.year,
      },
    }];
  });
}

const hasGenre = (item: FeedItem, genre: Genre) => {
  const ids = item.media_type === 'person' ? [] : genre[item.media_type]?.split('|').map(Number);
  return Boolean(item.genre_ids?.some((id) => ids?.includes(id)));
};

export function matchesFilters(item: FeedItem, filters: Filters, scope: BrowseScope): boolean {
  if (item.media_type === 'person') return !filters.genre && !filters.year && !filters.lang && !filters.rating;
  const picked = findGenre(filters.genre);
  if (picked && !hasGenre(item, picked)) return false;
  if (scope.genre && !hasGenre(item, scope.genre)) return false;
  if (filters.year && yearOf(item.release_date || item.first_air_date) !== filters.year) return false;
  if (filters.rating && (item.vote_average || 0) < Number(filters.rating)) return false;
  return !filters.lang || item.original_language === filters.lang;
}

/** Higher values come first. */
export function sortValue(item: FeedItem, sort: FeedSort): number {
  if (sort === 'popularity') return item.popularity || 0;
  if (sort === 'rating') return item.vote_average || 0;
  if (sort === 'newest' || sort === 'oldest') {
    const time = Date.parse(item.release_date || item.first_air_date || '');
    if (Number.isNaN(time)) return -Infinity;
    return sort === 'newest' ? time : -time;
  }
  return 0;
}

/** Identifies one set of requests, so results are never shown under the wrong filters. */
export const feedKey = (sources: FeedSource[], sort: FeedSort) => JSON.stringify([sources, sort]);
