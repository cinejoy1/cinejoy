'use client';

// Loads titles page by page from one or more catalog requests and merges them
// into one correctly sorted list (for example movies and TV shows together).
import { useCallback, useEffect, useRef, useState } from 'react';
import { catalogGet, type CatalogParams } from './catalog-api';
import type { MediaType, Page, TitleCard } from './tmdb-types';

export type FeedSort = 'relevance' | 'popularity' | 'rating' | 'newest' | 'oldest' | 'revenue';

export interface FeedItem extends TitleCard {
  media_type: MediaType | 'person';
  popularity?: number;
  original_language?: string;
  profile_path?: string | null;
  known_for_department?: string;
}

export interface FeedSource {
  path: string;
  /** null when each result says for itself what it is (search/multi). */
  type: MediaType | null;
  params: CatalogParams;
}

interface Cursor extends FeedSource {
  page: number;
  totalPages: number;
  total: number;
  /** Sort value of the last title received. Later pages cannot go above it. */
  mark: number;
}

interface Feed {
  cursors: Cursor[];
  waiting: FeedItem[];
  seen: Set<string>;
  busy: boolean;
  controller: AbortController;
}

interface View {
  items: FeedItem[];
  total: number;
  pages: number;
  loading: boolean;
  hasMore: boolean;
  error: string | null;
}

const EMPTY: View = { items: [], total: 0, pages: 0, loading: true, hasMore: false, error: null };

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

export function sortParam(sort: FeedSort, type: MediaType): string {
  const date = type === 'tv' ? 'first_air_date' : 'primary_release_date';
  if (sort === 'rating') return 'vote_average.desc';
  if (sort === 'revenue') return 'revenue.desc';
  if (sort === 'newest') return `${date}.desc`;
  if (sort === 'oldest') return `${date}.asc`;
  return 'popularity.desc';
}

async function loadPage(cursor: Cursor, feed: Feed, sort: FeedSort) {
  const data = await catalogGet<Page<FeedItem>>(
    cursor.path, { ...cursor.params, page: cursor.page + 1 }, feed.controller.signal,
  );
  cursor.page += 1;
  cursor.total = data.total_results;
  cursor.totalPages = data.results.length ? Math.min(data.total_pages, 500) : cursor.page;
  const results = data.results.map((item) => ({ ...item, media_type: cursor.type || item.media_type }));
  if (results.length) cursor.mark = sortValue(results[results.length - 1], sort);
  for (const item of results) {
    const key = `${item.media_type}-${item.id}`;
    if (feed.seen.has(key) || !(item.poster_path || item.profile_path)) continue;
    feed.seen.add(key);
    feed.waiting.push(item);
  }
}

export function useTitleFeed(sources: FeedSource[], sort: FeedSort) {
  // Text form of the request, so a new but equal array does not reload anything.
  const key = JSON.stringify([sources, sort]);
  const [view, setView] = useState<View>(EMPTY);
  const feedRef = useRef<Feed | null>(null);

  const loadMore = useCallback(async () => {
    const feed = feedRef.current;
    if (!feed || feed.busy) return;
    const open = feed.cursors.filter((cursor) => cursor.page < cursor.totalPages);
    if (!open.length) return;
    feed.busy = true;
    setView((current) => ({ ...current, loading: true, error: null }));

    // Only the source that is holding the list back needs its next page.
    const highest = Math.max(...open.map((cursor) => cursor.mark));
    let error: string | null = null;
    const requests = open.filter((cursor) => cursor.mark === highest).map((cursor) => loadPage(cursor, feed, sort));
    for (const result of await Promise.allSettled(requests)) {
      if (result.status === 'rejected') {
        error = result.reason instanceof Error ? result.reason.message : 'Something went wrong. Please try again.';
      }
    }
    if (feed.controller.signal.aborted) return;
    feed.busy = false;

    let ready: FeedItem[] = [];
    const remaining = feed.cursors.filter((cursor) => cursor.page < cursor.totalPages);
    if (!error) {
      const limit = Math.max(-Infinity, ...remaining.map((cursor) => cursor.mark));
      ready = feed.waiting
        .filter((item) => sortValue(item, sort) >= limit)
        .sort((a, b) => sortValue(b, sort) - sortValue(a, sort) || 0);
      const shown = new Set(ready);
      feed.waiting = feed.waiting.filter((item) => !shown.has(item));
    }
    setView((current) => ({
      items: ready.length ? [...current.items, ...ready] : current.items,
      total: feed.cursors.reduce((sum, cursor) => sum + cursor.total, 0),
      pages: error ? current.pages : current.pages + 1,
      loading: false,
      hasMore: remaining.length > 0,
      error,
    }));
  }, [sort]);

  useEffect(() => {
    const [requested] = JSON.parse(key) as [FeedSource[]];
    const controller = new AbortController();
    feedRef.current = {
      cursors: requested.map((source) => ({ ...source, page: 0, totalPages: 1, total: 0, mark: Infinity })),
      waiting: [],
      seen: new Set(),
      busy: false,
      controller,
    };
    setView({ ...EMPTY, loading: requested.length > 0 });
    loadMore();
    return () => controller.abort();
  }, [key, loadMore]);

  return { ...view, loadMore };
}
