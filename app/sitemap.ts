import type { MetadataRoute } from 'next';
import { articles, isoDate, lists } from '@/lib/content';
import { GENRES } from '@/lib/genres';
import { titleHref } from '@/lib/links';
import { findKeyword } from '@/lib/server/keywords';
import { DAY, getTitles, mapInBatches } from '@/lib/server/tmdb';
import { SITE_URL } from '@/lib/site';
import type { MediaType } from '@/lib/tmdb-types';

export const revalidate = 86400;
export const maxDuration = 20;

// Written as they appear in the address. Names TMDB does not know are left out below.
const KEYWORDS = [
  'sequel', 'based-on-novel-or-book', 'friendship', 'superhero', 'space', 'martial-arts', 'new-york-city',
  'murder', 'sibling-relationship', 'rivalry', 'investigation', 'magic', 'gore', 'ninja', 'alien',
  'space-travel', 'romance', 'witch', 'sports', 'politics', '1970s', 'ambition', '1980s', 'hero',
  'female-protagonist', 'shark', 'home-invasion', 'kidnapping', 'infidelity', 'astronaut', 'scientist',
  'bullying', 'espionage', 'spy', 'space-war', 'space-mission', 'space-battle', 'superhero-team', 'magic-show',
  'black-magic', 'evil-alien', 'alien-attack', 'alien-friendship', 'male-friendship', 'erotic', 'erotic-movie',
  'sex', 'epic-battle', 'obsession', 'cautionary', 'complicated', 'madness', 'dance', 'paranoia', 'nightmare',
  'hallucination', 'fear', 'theater', 'psychological-horror', 'businessman', 'dark-comedy',
  'psychological-thriller', 'family', 'critical', 'introspective', 'provocative', 'apocalypse', 'zombie',
  'addiction', 'horror-anthology', 'anthology', 'black-and-white', 'buddy-cop', 'bank-robber', 'bank-robbery',
  'time-loop', 'courtroom', 'courtroom-drama', 'heist', 'bank-heist', 'time-travel', 'admiring', 'complex',
  'winter', 'twist', 'shocking', 'antagonistic', 'teenage-romance', 'summer-romance', 'survival',
  'survival-horror', 'serial-killer', 'psycho', 'motivational', 'revenge', 'revenge-murderer', 'philosophical',
  'based-on-true-story', 'based-on-novel', 'coming-of-age', 'dystopian', 'post-apocalyptic', 'underdog',
  'strong-female-lead', 'anti-hero', 'vigilante', 'conspiracy', 'government-conspiracy',
  'artificial-intelligence', 'parallel-universe', 'alternate-reality', 'supernatural', 'ghost', 'haunted-house',
  'possession', 'exorcism',
];

const TITLE_SOURCES: [MediaType, string][] = [
  ...['trending/movie/week', 'movie/popular', 'movie/top_rated', 'movie/now_playing', 'movie/upcoming'].map(
    (path): [MediaType, string] => ['movie', path],
  ),
  ...['trending/tv/week', 'tv/popular', 'tv/top_rated'].map((path): [MediaType, string] => ['tv', path]),
];

// A TMDB failure is not caught: Next.js then keeps serving the previous sitemap
// instead of publishing one without the movies.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const requests = TITLE_SOURCES.flatMap(([type, path]) => [1, 2, 3].map((page) => ({ type, path, page })));
  const titles = (await mapInBatches(requests, ({ type, path, page }) => getTitles(type, path, { page }, DAY))).flat();
  const keywords = await mapInBatches(KEYWORDS, async (slug) => ((await findKeyword(slug)) ? slug : null));

  const paths = new Set([
    ...['/', '/movies', '/tv', '/discover', '/match', '/list', '/blog'],
    ...lists.map((list) => `/list/${list.slug}`),
    ...GENRES.map((genre) => `/genre/${genre.slug}`),
    ...titles.map((title) => titleHref(title)),
    ...keywords.filter((slug) => slug !== null).map((slug) => `/keyword/${slug}`),
  ]);

  return [
    ...[...paths].map((path) => ({ url: `${SITE_URL}${path === '/' ? '' : path}` })),
    // Only articles have a real publication date to report.
    ...articles.map((article) => ({
      url: `${SITE_URL}/blog/${article.slug}`,
      lastModified: isoDate(article.date),
    })),
  ];
}
