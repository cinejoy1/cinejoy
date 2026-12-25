'use client';

// Filterable, endlessly scrolling title grid used by the search, genre and keyword pages.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { SlidersHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import LoadError from '@/components/LoadError';
import { yearOf } from '@/lib/format';
import { findGenre, genreNames, genresFor, type Genre } from '@/lib/genres';
import { personSearchHref, titleHref } from '@/lib/links';
import { sortParam, sortValue, useTitleFeed, type FeedItem, type FeedSort, type FeedSource } from '@/lib/use-title-feed';
import type { MediaType } from '@/lib/tmdb-types';

const SORT_NAMES: Record<FeedSort, string> = {
  relevance: 'Best Match',
  popularity: 'Popularity',
  rating: 'Top Rated',
  newest: 'Newest First',
  oldest: 'Oldest First',
  revenue: 'Highest Revenue (movies)',
};

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => (currentYear - i).toString());

const LANGUAGES = [
  { id: 'en', name: 'English' }, { id: 'es', name: 'Spanish' }, { id: 'fr', name: 'French' },
  { id: 'ja', name: 'Japanese' }, { id: 'ko', name: 'Korean' }, { id: 'it', name: 'Italian' },
  { id: 'de', name: 'German' }, { id: 'zh', name: 'Chinese' }, { id: 'hi', name: 'Hindi' },
];

// The genre page keeps its existing red look; the other pages are cyan.
const THEMES = {
  cyan: {
    active: 'bg-[#01FAFD] text-[#06080C]',
    apply: 'bg-[#01FAFD] text-[#06080C] hover:bg-[#3FF9FB]',
    count: 'bg-[#06080C] text-[#01FAFD]',
    text: 'text-[#01FAFD]',
    panel: 'bg-[#0A0E14] border border-white/5',
    spinner: 'border-t-[#01FAFD]',
  },
  red: {
    active: 'bg-[#b50000] text-white',
    apply: 'bg-[#b50000] text-white hover:bg-[#8b0000]',
    count: 'bg-white text-[#b50000]',
    text: 'text-red-400',
    panel: 'bg-[#0F0F1A] border border-[#1F2937]',
    spinner: 'border-t-[#b50000]',
  },
};

// After this many pages the visitor decides whether to load more.
const AUTO_PAGES = 5;

interface Filters {
  sort: FeedSort;
  genre: string;
  year: string;
  language: string;
}

interface Props {
  heading: ReactNode;
  type?: MediaType | 'all';
  query?: string;
  genre?: Genre;
  keywordId?: number;
  accent?: keyof typeof THEMES;
}

function buildSources({ type = 'all', query, genre, keywordId }: Props, filters: Filters): FeedSource[] {
  if (query) {
    // TMDB cannot filter or sort a text search, so that happens on the loaded results.
    if (type === 'all') return [{ path: 'search/multi', type: null, params: { query } }];
    return [{ path: `search/${type}`, type, params: { query } }];
  }
  const types: MediaType[] = type === 'all' ? ['movie', 'tv'] : [type];
  const picked = findGenre(filters.genre);
  return types.flatMap((kind) => {
    if (kind === 'tv' && filters.sort === 'revenue') return [];
    // A genre that does not exist for this type has no results in it.
    const wanted = [genre, picked].filter((entry) => entry !== undefined).map((entry) => entry[kind]);
    if (wanted.includes(null)) return [];
    return [{
      path: `discover/${kind}`,
      type: kind,
      params: {
        sort_by: sortParam(filters.sort, kind),
        with_genres: [...new Set(wanted)].join(','),
        with_keywords: keywordId,
        with_original_language: filters.language,
        [kind === 'tv' ? 'first_air_date_year' : 'primary_release_year']: filters.year,
      },
    }];
  });
}

function matches(item: FeedItem, filters: Filters): boolean {
  if (item.media_type === 'person') return !filters.genre && !filters.year && !filters.language;
  const genreIds = findGenre(filters.genre)?.[item.media_type]?.split('|').map(Number);
  if (filters.genre && !item.genre_ids?.some((id) => genreIds?.includes(id))) return false;
  if (filters.year && yearOf(item.release_date || item.first_air_date) !== filters.year) return false;
  return !filters.language || item.original_language === filters.language;
}

function highlight(text: string, query: string): ReactNode {
  const start = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (start < 0) return text;
  const end = start + query.length;
  return <>{text.slice(0, start)}<span className="text-[#01FAFD] font-bold">{text.slice(start, end)}</span>{text.slice(end)}</>;
}

function Card({ item, query }: { item: FeedItem; query: string }) {
  const isPerson = item.media_type === 'person';
  const title = item.title || item.name || 'Untitled';
  const image = item.poster_path || item.profile_path;
  const genres = item.media_type === 'person' ? [] : genreNames(item.media_type, item.genre_ids).slice(0, 2);
  const href = item.media_type === 'person' ? personSearchHref(item) : titleHref(item, item.media_type);
  const badge = { movie: 'Movie', tv: 'TV', person: 'Person' }[item.media_type];

  return (
    <Link
      href={href}
      className="group relative block rounded-xl overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-[0_10px_30px_rgba(1,250,253,0.2)] hover:ring-1 hover:ring-[#01FAFD]/50"
    >
      <div className="aspect-[2/3] relative bg-[#10151D]">
        <Image
          src={`https://image.tmdb.org/t/p/w342${image}`}
          alt={title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 17vw"
          className="object-cover transition-all duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className={`absolute top-2 left-2 z-20 px-1.5 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-wider ${
          item.media_type === 'movie' ? 'bg-[#01FAFD] text-[#06080C]' : isPerson ? 'bg-white text-black' : 'bg-blue-600 text-white'
        }`}>
          {badge}
        </div>
        {!isPerson && (
          <div className="absolute top-2 right-2 z-20 flex items-center gap-1 bg-black/70 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded-full shadow-md">
            <span className="text-[#01FAFD] text-[10px] md:text-xs">★</span>
            <span className="text-white font-bold text-[9px] md:text-[11px]">
              {item.vote_average ? item.vote_average.toFixed(1) : 'N/A'}
            </span>
          </div>
        )}
        <div className={`absolute inset-0 bg-gradient-to-t from-[#06080C]/95 via-[#06080C]/40 to-transparent transition-opacity duration-500 flex flex-col justify-end p-4 ${
          isPerson ? '' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
        }`}>
          <span className="text-gray-400 text-[11px] font-medium mb-0.5">
            {isPerson ? item.known_for_department : yearOf(item.release_date || item.first_air_date) || 'N/A'}
          </span>
          <h3 className="text-white font-bold text-xs md:text-sm leading-tight mb-2 line-clamp-2">{highlight(title, query)}</h3>
          <div className="flex flex-wrap gap-1">
            {genres.map((name) => (
              <span key={name} className="text-[9px] md:text-[10px] px-2 py-0.5 rounded-md font-semibold uppercase tracking-wider bg-[#01FAFD]/90 text-[#06080C]">
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function TitleExplorer(props: Props) {
  const { heading, type = 'all', query = '', genre, accent = 'cyan' } = props;
  const theme = THEMES[accent];
  const defaults: Filters = { sort: query ? 'relevance' : 'popularity', genre: '', year: '', language: '' };
  const [filters, setFilters] = useState(defaults);
  const [draft, setDraft] = useState(defaults);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const sources = buildSources(props, filters);
  // A text search is sorted here, so changing the order must not reload it.
  const feed = useTitleFeed(sources, query ? 'relevance' : filters.sort);
  const { loading, hasMore, error, pages, loadMore } = feed;

  const items = useMemo(() => {
    if (!query) return feed.items;
    const found = feed.items.filter((item) => matches(item, filters));
    return filters.sort === 'relevance'
      ? found
      : found.sort((a, b) => sortValue(b, filters.sort) - sortValue(a, filters.sort) || 0);
  }, [feed.items, filters, query]);

  const autoLoad = hasMore && !loading && !error && (pages === 0 || pages % AUTO_PAGES !== 0);
  useEffect(() => {
    const target = sentinel.current;
    if (!autoLoad || !target) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) loadMore();
    }, { rootMargin: '400px' });
    observer.observe(target);
    return () => observer.disconnect();
  }, [autoLoad, pages, loadMore]);

  const change = (next: Filters) => {
    setFilters(next);
    setDraft(next);
  };

  const sortNames: FeedSort[] = query
    ? ['relevance', 'popularity', 'rating', 'newest', 'oldest']
    : ['popularity', 'rating', ...(type === 'tv' ? [] : ['revenue' as const]), 'newest', 'oldest'];
  const groups = [
    { field: 'sort' as const, label: 'Sort By', options: sortNames.map((id) => ({ id: id as string, name: SORT_NAMES[id] })) },
    ...(genre ? [] : [{ field: 'genre' as const, label: 'Genre', options: genresFor(type).map(({ slug, name }) => ({ id: slug, name })) }]),
    { field: 'year' as const, label: 'Year', options: YEARS.map((year) => ({ id: year, name: year })) },
    { field: 'language' as const, label: 'Language', options: LANGUAGES },
  ];
  const active = groups.filter(({ field }) => filters[field] !== defaults[field]);
  const filteredSearch = Boolean(query) && (filters.genre || filters.year || filters.language);
  const total = filteredSearch ? items.length : feed.total;

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          {heading}
          <p className="text-gray-400 text-sm" aria-live="polite">
            {pages === 0 ? (error ? '' : sources.length ? 'Loading…' : 'No results') : (
              <>
                <span className="text-white font-semibold">{total.toLocaleString('en-US')}</span>{' '}
                {total === 1 ? 'result' : 'results'}
                {filteredSearch && hasMore ? ' so far' : ''}
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(filters);
            setIsFilterOpen(!isFilterOpen);
          }}
          aria-expanded={isFilterOpen}
          className={`flex items-center justify-center gap-2 px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm transition-all shadow-lg ${
            isFilterOpen || active.length > 0 ? theme.active : `${theme.panel} text-white hover:border-gray-500`
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {active.length > 0 && (
            <span className={`ml-1 rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold ${theme.count}`}>
              {active.length}
            </span>
          )}
        </button>
      </div>

      <AnimatePresence>
        {isFilterOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full mb-8 overflow-hidden"
          >
            <div className={`rounded-2xl p-6 ${theme.panel}`}>
              <div className={`grid grid-cols-1 gap-6 ${genre ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4'}`}>
                {groups.map(({ field, label, options }) => (
                  <div key={field}>
                    <div className="flex justify-between items-center mb-3">
                      <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</h2>
                      {draft[field] !== defaults[field] && (
                        <button type="button" onClick={() => setDraft({ ...draft, [field]: defaults[field] })} className={`text-xs ${theme.text}`}>
                          Clear
                        </button>
                      )}
                    </div>
                    <div className={`max-h-48 overflow-y-auto pr-2 ${field === 'year' ? 'grid grid-cols-3 gap-1' : 'space-y-1'}`}>
                      {options.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={draft[field] === option.id}
                          onClick={() => setDraft({ ...draft, [field]: option.id })}
                          className={`w-full px-3 py-2 rounded-lg text-sm transition-colors ${field === 'year' ? 'text-center' : 'text-left'} ${
                            draft[field] === option.id ? theme.active : 'text-gray-400 hover:bg-[#1F2937] hover:text-white'
                          }`}
                        >
                          {option.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-6 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setFilters(draft);
                    setIsFilterOpen(false);
                  }}
                  className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${theme.apply}`}
                >
                  Apply Filters
                </button>
                <button
                  type="button"
                  onClick={() => {
                    change(defaults);
                    setIsFilterOpen(false);
                  }}
                  className="px-4 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Reset All
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {active.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {active.map(({ field, label, options }) => (
            <button
              key={field}
              type="button"
              aria-label={`Remove filter: ${label}`}
              onClick={() => change({ ...filters, [field]: defaults[field] })}
              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 hover:opacity-80 ${theme.active}`}
            >
              {options.find((option) => option.id === filters[field])?.name}
              <X className="w-3 h-3" />
            </button>
          ))}
        </div>
      )}

      {items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-5">
          {items.map((item) => <Card key={`${item.media_type}-${item.id}`} item={item} query={query} />)}
        </div>
      )}

      {error && <LoadError message={error} onRetry={loadMore} />}
      {!error && !loading && !hasMore && items.length === 0 && (
        <div className="text-center py-20">
          <p className="text-gray-400 text-lg">No results found.</p>
          <p className="text-gray-500 text-sm mt-2">
            {active.length ? 'Try removing a filter.' : 'Try a different search term.'}
          </p>
        </div>
      )}
      <div ref={sentinel} className="w-full flex items-center justify-center py-12 min-h-32">
        {loading && sources.length > 0 && (
          <div role="status" aria-label="Loading" className={`w-8 h-8 border-4 border-[#1F2937] rounded-full animate-spin ${theme.spinner}`} />
        )}
        {!loading && !error && hasMore && !autoLoad && (
          <button type="button" onClick={loadMore} className={`px-6 py-3 rounded-lg text-sm font-bold ${theme.apply}`}>
            Load more
          </button>
        )}
        {!loading && !hasMore && items.length > 0 && <p className="text-gray-500 text-sm">End of results</p>}
      </div>
    </>
  );
}
