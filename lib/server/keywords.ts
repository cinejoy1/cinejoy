import 'server-only';
import { cache } from 'react';
import { idFromSlug, keywordHref, slugText } from '../links';
import type { Keyword, Page } from '../tmdb-types';
import { DAY, tmdb, tmdbOrNull } from './tmdb';

/** Finds the TMDB keyword whose name matches a page address exactly. */
export const findKeyword = cache(async (slug: string): Promise<Keyword | null> => {
  const data = await tmdb<Page<Keyword>>('search/keyword', { query: slug.replace(/-/g, ' ') }, DAY);
  const match = data.results.find((keyword) => slugText(keyword.name) === slug);
  if (match) return match;

  const id = idFromSlug(slug);
  const keyword = id ? await tmdbOrNull<Keyword>(`keyword/${id}`, {}, DAY) : null;
  return keyword && keywordHref(keyword) === `/keyword/${slug}` ? keyword : null;
});
