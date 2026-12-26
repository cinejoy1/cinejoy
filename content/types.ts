// The fields of a list and of an article. A file with a missing or misspelled
// field stops the build with a message that names it.
import type { ArticleCategory, ListCategory } from './categories.ts';

/**
 * published: normal.
 * review:    the page stays online with a note, but is not promoted anywhere.
 * draft:     not on the site at all.
 */
export type Status = 'published' | 'review' | 'draft';

export interface ListItem {
  /** Number in the TMDB address, such as 11324 in themoviedb.org/movie/11324. */
  id: number;
  type?: 'movie' | 'tv';
  /** Title and year, such as "Shutter Island (2010)". Checked against TMDB. */
  title: string;
  /** One or two sentences about the title. */
  note: string;
  /** The film a "Movies Like" list is based on. Shown first and not counted. */
  basis?: boolean;
  /** Why TMDB does not credit the person for this title. Read by the list check. */
  uncredited?: string;
}

export interface MovieList {
  slug: string;
  category: ListCategory;
  status?: Status;
  title: string;
  /** Title and description for search engines. */
  metaTitle: string;
  metaDescription: string;
  focusKeyword?: string;
  /** Tags. They also decide which articles are shown as related. */
  keywords: string[];
  coverImage: string;
  shortDescription: string;
  /** Text above and below the titles, in simple HTML. */
  introduction: string;
  conclusion: string;
  /** TMDB number of the person the list is about. */
  personId?: number;
  movies: ListItem[];
}

export interface Article {
  slug: string;
  category: ArticleCategory;
  status?: Status;
  title: string;
  /** Title and description for search engines. */
  seoTitle?: string;
  seoDescription?: string;
  excerpt: string;
  coverImage: string;
  author: string;
  /** Written as "June 28, 2026". */
  date: string;
  /** Tags. They also decide which lists and articles are shown as related. */
  keywords: string[];
  readTime: string;
  /** TMDB number of the movie the article is about. */
  related?: number;
  showRelatedMovies?: boolean;
  /** The text, in simple HTML. [AD] marks a place for a banner. */
  content: string;
}
