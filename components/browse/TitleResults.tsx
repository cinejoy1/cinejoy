'use client';

import { Fragment, useEffect, useMemo, useRef } from 'react';
import { SearchX } from 'lucide-react';
import LoadError from '@/components/LoadError';
import AdBanner from '@/components/ads/AdBanner';
import PersonCard from '@/components/cards/PersonCard';
import TitleCard from '@/components/cards/TitleCard';
import { Button } from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { hasBreakAfter } from '@/lib/ads';
import { filtersAfterLoading, matchesFilters, sortValue, type BrowseScope, type FeedSource, type Filters } from '@/lib/browse';
import type { FirstPages } from '@/lib/title-feed';
import { useTitleFeed } from '@/lib/use-title-feed';

/** Pages loaded by scrolling before a "Load more" button appears, so the footer stays reachable. */
const AUTO_PAGES = 4;
/** The most cards in one row. So a row always follows the last banner, before the native ad below the grid. */
const FULL_ROW = 6;

interface Props {
  scope: BrowseScope;
  filters: Filters;
  sources: FeedSource[];
  first?: FirstPages | null;
  onReset: () => void;
}

/** The grid of titles. Must be given a new key when the sources change. */
export default function TitleResults({ scope, filters, sources, first, onReset }: Props) {
  // A text search is ordered here, so changing the order must not reload it.
  const feed = useTitleFeed(sources, filters.q ? 'relevance' : filters.sort, first);
  const { hasMore, loading, error, rounds, loadMore } = feed;
  const sentinel = useRef<HTMLDivElement>(null);
  const limited = Boolean(filters.genre || filters.year || filters.rating || filters.lang);
  const late = filtersAfterLoading(filters);

  const items = useMemo(() => {
    if (!late) return feed.items;
    const found = feed.items.filter((item) => matchesFilters(item, filters, scope));
    if (!filters.q || filters.sort === 'relevance') return found;
    return found.sort((a, b) => sortValue(b, filters.sort) - sortValue(a, filters.sort) || 0);
  }, [feed.items, filters, late, scope]);

  const autoLoad = hasMore && !loading && !error && rounds % AUTO_PAGES !== 0;
  useEffect(() => {
    const target = sentinel.current;
    if (!autoLoad || !target) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) loadMore();
    }, { rootMargin: '600px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, [autoLoad, rounds, loadMore]);

  // While only part of the titles is loaded, the number of matches is not known.
  const partial = late && (limited || Boolean(scope.genre)) && hasMore;
  const total = late && (limited || scope.genre) ? items.length : feed.total;
  // TMDB stops counting at 20,000 for each type.
  const capped = !late && total >= 20000;
  const mixed = filters.type === 'all';

  return (
    <div>
      <h2 className="sr-only">Titles</h2>
      <p role="status" className="mb-4 text-sm text-soft">
        {rounds === 0 ? (loading ? 'Loading titles…' : '') : partial ? `${items.length} found so far` : `${capped ? 'More than ' : ''}${(capped ? Math.floor(total / 10000) * 10000 : total).toLocaleString('en-US')} ${scope.people ? (total === 1 ? 'person' : 'people') : total === 1 ? 'title' : 'titles'}`}
      </p>

      {items.length > 0 && (
        // "dense": the next cards fill the row above a banner, so it leaves no gap.
        <ul className="poster-grid grid-flow-dense">
          {items.map((item, index) => (
            <Fragment key={`${item.media_type}-${item.id}`}>
              <li>
                {item.media_type === 'person'
                  ? <PersonCard person={item} detail={item.known_for_department} sizes="(max-width: 640px) 45vw, 200px" />
                  : <TitleCard item={item} type={item.media_type} showType={mixed} priority={index < 4} />}
              </li>
              {hasBreakAfter(index + 1, items.length, hasMore ? 1 : FULL_ROW) && (
                <li className="col-span-full py-2 has-[>[hidden]]:hidden"><AdBanner name={`grid-${index + 1}`} count={2} /></li>
              )}
            </Fragment>
          ))}
        </ul>
      )}

      {rounds === 0 && loading && <CardGridSkeleton />}
      {error && <div className="mt-8"><LoadError message={error} onRetry={loadMore} /></div>}
      {!error && !loading && !hasMore && items.length === 0 && (
        <EmptyState
          Icon={SearchX}
          title={filters.q ? `Nothing found for "${filters.q}"` : 'No titles match these filters'}
          text={limited ? 'Try removing a filter or choosing a wider one.' : 'Check the spelling, or try a shorter title.'}
        >
          {(limited || filters.sort === 'revenue') && <Button variant="secondary" onClick={onReset}>Clear filters</Button>}
        </EmptyState>
      )}

      <div ref={sentinel} className="flex min-h-24 items-center justify-center pt-8">
        {loading && rounds > 0 && (
          <div role="status" aria-label="Loading more titles" className="size-8 animate-spin rounded-full border-[3px] border-line border-t-lime" />
        )}
        {!loading && !error && hasMore && !autoLoad && <Button variant="secondary" size="lg" onClick={loadMore}>Load more</Button>}
        {!loading && !hasMore && items.length > 12 && <p className="text-sm text-mute">That is everything.</p>}
      </div>
    </div>
  );
}
