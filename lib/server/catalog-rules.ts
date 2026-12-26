import 'server-only';
import { HOUR } from './tmdb';

// The only TMDB lookups the browser may request, with the parameters each one
// accepts. Anything else is refused, so this cannot be used as an open proxy.
type Check = (value: string) => boolean;

const page: Check = (v) => /^[1-9]\d{0,2}$/.test(v) && Number(v) <= 500;
const year: Check = (v) => /^(19|20)\d\d$/.test(v);
const ids: Check = (v) => /^\d{1,7}([|,]\d{1,7}){0,9}$/.test(v);
const language: Check = (v) => /^[a-z]{2}$/.test(v);
const text: Check = (v) => v.trim().length > 0 && v.length <= 100;
const oneOf = (...values: string[]): Check => (v) => values.includes(v);

const discover = {
  page, with_genres: ids, with_keywords: ids, with_original_language: language, 'vote_average.gte': oneOf('5', '6', '7', '8'),
};
const search = { query: text, page };

export interface CatalogRule {
  pattern: RegExp;
  params: Record<string, Check>;
  required?: string[];
  /** How long the CDN may reuse the answer, in seconds. */
  ttl: number;
}

export const MOVIE_SORTS = [
  'popularity.desc', 'vote_average.desc', 'revenue.desc', 'primary_release_date.desc', 'primary_release_date.asc',
];
export const TV_SORTS = ['popularity.desc', 'vote_average.desc', 'first_air_date.desc', 'first_air_date.asc'];

export const CATALOG_RULES: CatalogRule[] = [
  {
    pattern: /^discover\/movie$/,
    params: { ...discover, sort_by: oneOf(...MOVIE_SORTS), primary_release_year: year },
    ttl: HOUR,
  },
  {
    pattern: /^discover\/tv$/,
    params: { ...discover, sort_by: oneOf(...TV_SORTS), first_air_date_year: year },
    ttl: HOUR,
  },
  { pattern: /^trending\/(all|movie|tv)\/week$/, params: { page }, ttl: HOUR },
  { pattern: /^search\/(movie|tv|person|multi)$/, params: search, required: ['query'], ttl: HOUR / 2 },
  { pattern: /^(movie|tv)\/[1-9]\d{0,8}\/videos$/, params: {}, ttl: 6 * HOUR },
  { pattern: /^(movie|tv)\/[1-9]\d{0,8}\/reviews$/, params: { page }, ttl: 6 * HOUR },
  { pattern: /^tv\/[1-9]\d{0,8}\/season\/\d{1,3}$/, params: {}, ttl: 6 * HOUR },
];
