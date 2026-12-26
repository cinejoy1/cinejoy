'use client';

// Loads a title feed page by page. The component using this hook must be
// remounted (with a key) when the requests change.
import { useCallback, useEffect, useRef, useState } from 'react';
import { feedKey, type FeedItem, type FeedSort, type FeedSource } from './browse';
import { catalogGet } from './catalog-api';
import { addPage, openCursors, settle, startFeed, type Feed, type FirstPages } from './title-feed';
import type { Page } from './tmdb-types';

// Lists opened recently, so the Back button returns to the same place in them.
const KEEP = 6;
const MAX_AGE_MS = 10 * 60 * 1000;
const recent = new Map<string, { feed: Feed; at: number }>();

function remembered(key: string): Feed | null {
  const entry = recent.get(key);
  return entry && Date.now() - entry.at < MAX_AGE_MS ? entry.feed : null;
}

export function useTitleFeed(sources: FeedSource[], sort: FeedSort, first?: FirstPages | null) {
  const [key] = useState(() => feedKey(sources, sort));
  // Only the browser fills "recent", so the server always starts from the first page.
  const [feed] = useState(() => remembered(key) || startFeed(sources, sort, first));
  const [state, setState] = useState({ rounds: feed.rounds, loading: feed.rounds === 0 && sources.length > 0, error: null as string | null });
  const controller = useRef<AbortController | null>(null);
  const busy = useRef(false);

  const loadMore = useCallback(async () => {
    const signal = controller.current?.signal;
    const open = openCursors(feed);
    if (busy.current || !signal || !open.length) return;
    busy.current = true;
    setState((current) => ({ ...current, loading: true, error: null }));

    // Only the source that is holding the list back needs its next page.
    const highest = Math.max(...open.map((cursor) => cursor.mark));
    const requests = open.filter((cursor) => cursor.mark === highest).map(async (cursor) => {
      const data = await catalogGet<Page<FeedItem>>(cursor.path, { ...cursor.params, page: cursor.page + 1 }, signal);
      if (!signal.aborted) addPage(feed, cursor, data);
    });
    let error: string | null = null;
    for (const result of await Promise.allSettled(requests)) {
      if (result.status === 'rejected') {
        error = result.reason instanceof Error ? result.reason.message : 'Something went wrong. Please try again.';
      }
    }
    if (signal.aborted) return;
    busy.current = false;
    if (!error) settle(feed);
    setState({ rounds: feed.rounds, loading: false, error });
  }, [feed]);

  useEffect(() => {
    controller.current = new AbortController();
    busy.current = false;
    if (feed.rounds === 0) loadMore();
    return () => {
      controller.current?.abort();
      if (feed.rounds === 0) return;
      recent.delete(key);
      recent.set(key, { feed, at: Date.now() });
      if (recent.size > KEEP) recent.delete(recent.keys().next().value!);
    };
  }, [feed, key, loadMore]);

  return {
    items: feed.shown,
    total: feed.cursors.reduce((sum, cursor) => sum + cursor.total, 0),
    hasMore: openCursors(feed).length > 0,
    loadMore,
    ...state,
  };
}
