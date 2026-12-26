// Reads the lists and articles in /content. Pages use these helpers, never the files directly.
import { allArticles } from '@/content/articles/index.ts';
import { ARTICLE_CATEGORIES, LIST_CATEGORIES } from '@/content/categories.ts';
import { allLists } from '@/content/lists/index.ts';
import type { Article, MovieList } from '@/content/types.ts';
import type { MediaType } from './tmdb-types';

export type { Article, MovieList };

const timeOf = (article: Article) => new Date(`${article.date} UTC`).getTime();

/** Everything that has a page. */
export const lists = allLists.filter((list) => list.status !== 'draft');
export const articles = allArticles
  .filter((article) => article.status !== 'draft')
  .sort((a, b) => timeOf(b) - timeOf(a));

/** What other pages may promote. Content under review is left out. */
export const featuredLists = lists.filter((list) => list.status !== 'review');
export const featuredArticles = articles.filter((article) => article.status !== 'review');

export const findList = (slug: string) => lists.find((list) => list.slug === slug);
export const findArticle = (slug: string) => articles.find((article) => article.slug === slug);

export const listHref = (list: MovieList) => `/list/${list.slug}`;
export const articleHref = (article: Article) => `/blog/${article.slug}`;
export const listCategory = (list: MovieList) => LIST_CATEGORIES[list.category].name;
export const articleCategory = (article: Article) => ARTICLE_CATEGORIES[article.category].name;

/** "21 titles". The film a "Movies Like" list is based on is not counted. */
export function countTitles(list: MovieList) {
  const count = list.movies.filter((entry) => !entry.basis).length;
  return `${count} ${count === 1 ? 'title' : 'titles'}`;
}

/** "June 28, 2026" -> "2026-06-28" */
export const isoDate = (date: string) => new Date(`${date} UTC`).toISOString().slice(0, 10);

function sharesTag(a: string[], b: string[]): boolean {
  return a.some((one) => b.some((two) => {
    const [x, y] = [one.toLowerCase(), two.toLowerCase()];
    return x.includes(y) || y.includes(x);
  }));
}

/** Lists that share a title with this one come first, then lists of the same category. */
export function relatedLists(list: MovieList, max = 3): MovieList[] {
  const keys = new Set(list.movies.map((entry) => `${entry.type || 'movie'}-${entry.id}`));
  const shared = (other: MovieList) => other.movies.filter((entry) => keys.has(`${entry.type || 'movie'}-${entry.id}`)).length;
  return featuredLists
    .filter((other) => other !== list)
    .map((other) => ({ other, points: shared(other) + (other.category === list.category ? 2 : 0) }))
    .sort((a, b) => b.points - a.points)
    .slice(0, max)
    .map(({ other }) => other);
}

export const articlesForTags = (tags: string[], except?: Article) =>
  featuredArticles.filter((article) => article !== except && sharesTag(article.keywords, tags));

export const listsForTags = (tags: string[]) => featuredLists.filter((list) => sharesTag(list.keywords, tags));

/** Lists that include a title. Shown on that title's own page. */
export const listsWithTitle = (type: MediaType, id: number) =>
  featuredLists.filter((list) => list.movies.some((entry) => entry.id === id && (entry.type || 'movie') === type));

/** Articles about a title: it is their related film, or one of their tags. */
export const articlesWithTitle = (type: MediaType, id: number, name: string) =>
  featuredArticles.filter((article) =>
    (type === 'movie' && article.related === id)
    || article.keywords.some((tag) => tag.toLowerCase() === name.toLowerCase()));

export interface ContentHit {
  kind: 'collection' | 'article';
  title: string;
  href: string;
  image: string;
  detail: string;
}

/** Small index for the search box: titles and tags, without the texts. */
export const contentIndex: (ContentHit & { text: string })[] = [
  ...featuredLists.map((list) => ({
    kind: 'collection' as const, title: list.title, href: listHref(list), image: list.coverImage,
    detail: countTitles(list), text: [list.title, ...list.keywords].join(' ').toLowerCase(),
  })),
  ...featuredArticles.map((article) => ({
    kind: 'article' as const, title: article.title, href: articleHref(article), image: article.coverImage,
    detail: articleCategory(article), text: [article.title, ...article.keywords].join(' ').toLowerCase(),
  })),
];

export type ContentIndex = typeof contentIndex;
