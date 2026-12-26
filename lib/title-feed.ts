// Merges pages of one or more catalog requests into one correctly sorted list,
// for example movies and TV shows together. No network access and no React here.
import { feedKey, sortValue, type FeedItem, type FeedSort, type FeedSource } from './browse';
import type { Page } from './tmdb-types';

export interface Cursor extends FeedSource {
  page: number;
  totalPages: number;
  total: number;
  /** Sort value of the last title received. Later pages cannot go above it. */
  mark: number;
}

export interface Feed {
  sort: FeedSort;
  cursors: Cursor[];
  waiting: FeedItem[];
  shown: FeedItem[];
  seen: Set<string>;
  rounds: number;
}

/** First page of every request, loaded by the server. */
export interface FirstPages {
  key: string;
  pages: Page<FeedItem>[];
}

export function createFeed(sources: FeedSource[], sort: FeedSort): Feed {
  return {
    sort,
    cursors: sources.map((source) => ({ ...source, page: 0, totalPages: 1, total: 0, mark: Infinity })),
    waiting: [], shown: [], seen: new Set(), rounds: 0,
  };
}

export const openCursors = (feed: Feed) => feed.cursors.filter((cursor) => cursor.page < cursor.totalPages);

/** Adds one page of results. */
export function addPage(feed: Feed, cursor: Cursor, data: Page<FeedItem>) {
  cursor.page += 1;
  cursor.total = data.total_results;
  cursor.totalPages = data.results.length ? Math.min(data.total_pages, 500) : cursor.page;
  const results = data.results.map((item) => ({ ...item, media_type: cursor.type || item.media_type || 'person' }));
  if (results.length) cursor.mark = sortValue(results[results.length - 1], feed.sort);
  const isSearch = cursor.path.startsWith('search/');
  for (const item of results) {
    const key = `${item.media_type}-${item.id}`;
    if (feed.seen.has(key) || !(item.poster_path || item.profile_path)) continue;
    if (item.media_type === 'person' && !isSearch) continue;
    feed.seen.add(key);
    feed.waiting.push(item);
  }
}

/** Moves every title whose place is certain to the shown list. */
export function settle(feed: Feed) {
  const limit = Math.max(-Infinity, ...openCursors(feed).map((cursor) => cursor.mark));
  const ready = feed.waiting
    .filter((item) => sortValue(item, feed.sort) >= limit)
    .sort((a, b) => sortValue(b, feed.sort) - sortValue(a, feed.sort) || 0);
  const moved = new Set(ready);
  feed.waiting = feed.waiting.filter((item) => !moved.has(item));
  feed.shown = [...feed.shown, ...ready];
  feed.rounds += 1;
}

/** A feed that already contains the server's first pages, when they belong to these requests. */
export function startFeed(sources: FeedSource[], sort: FeedSort, first?: FirstPages | null): Feed {
  const feed = createFeed(sources, sort);
  if (first && first.key === feedKey(sources, sort) && first.pages.length === sources.length && sources.length) {
    feed.cursors.forEach((cursor, index) => addPage(feed, cursor, first.pages[index]));
    settle(feed);
  }
  return feed;
}
