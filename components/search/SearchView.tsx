'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search, SearchX, X } from 'lucide-react';
import NativeBanner from '@/components/ads/NativeBanner';
import TitleBrowser from '@/components/browse/TitleBrowser';
import PersonCard from '@/components/cards/PersonCard';
import TitleCard from '@/components/cards/TitleCard';
import LoadError from '@/components/LoadError';
import { Button, ButtonLink } from '@/components/ui/Button';
import { chipClass } from '@/components/ui/Chip';
import EmptyState from '@/components/ui/EmptyState';
import Rail, { RAIL_POSTER } from '@/components/ui/Rail';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import type { FeedItem } from '@/lib/browse';
import { catalogGet } from '@/lib/catalog-api';
import type { ContentHit } from '@/lib/content';
import type { MediaType, Page } from '@/lib/tmdb-types';
import type { FirstPages } from '@/lib/title-feed';
import { useQuery } from '@/lib/use-query';

const TABS = [
  { id: 'all', name: 'All' }, { id: 'movies', name: 'Movies' }, { id: 'tv', name: 'TV shows' },
  { id: 'people', name: 'People' }, { id: 'collections', name: 'Collections' }, { id: 'articles', name: 'Articles' },
] as const;
type Tab = (typeof TABS)[number]['id'];

/** Collections and articles, found on our own site. */
function HitList({ hits }: { hits: ContentHit[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {hits.map((hit) => (
        <li key={hit.href}>
          <Link href={hit.href} prefetch={false} className="group flex h-full items-center gap-4 rounded-box border border-line bg-card p-3 pr-4 transition-colors hover:border-lime/60">
            {/* eslint-disable-next-line @next/next/no-img-element -- small local pictures */}
            <img src={hit.image} alt="" loading="lazy" className="aspect-video w-28 shrink-0 rounded-ctl object-cover sm:w-36" />
            <span className="min-w-0">
              <span className="line-clamp-2 font-semibold group-hover:text-lime">{hit.title}</span>
              <span className="mt-1 block text-sm text-soft">{hit.detail}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Group({ title, more, children }: { title: string; more?: () => void; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="display text-xl md:text-2xl">{title}</h2>
        {more && (
          <button type="button" onClick={more} className="inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-lime hover:text-lime-hi">
            See all <span className="sr-only">{title.toLowerCase()}</span><ArrowRight aria-hidden className="size-4" />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function Nothing({ query }: { query: string }) {
  return (
    <EmptyState Icon={SearchX} title={`Nothing found for "${query}"`} text="Check the spelling, use fewer words, or try the original title.">
      <ButtonLink href="/discover">Browse by genre</ButtonLink>
      <ButtonLink href="/match" variant="secondary">Try the Movie Picker</ButtonLink>
    </EmptyState>
  );
}

/** The first results of every kind, from a single request. */
function Everything({ query, hits, open }: { query: string; hits: ContentHit[]; open: (tab: Tab) => void }) {
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    catalogGet<Page<FeedItem>>('search/multi', { query, page: 1 }, controller.signal)
      .then((data) => { setItems(data.results); setError(''); })
      .catch((reason) => !controller.signal.aborted && setError(reason instanceof Error ? reason.message : 'Please try again.'));
    return () => controller.abort();
  }, [query, attempt]);

  const titles = (type: MediaType) => (items || []).filter((item) => item.media_type === type && item.poster_path);
  const people = (items || []).filter((item) => item.media_type === 'person').sort((a, b) => Number(Boolean(b.profile_path)) - Number(Boolean(a.profile_path)));
  // Shown together with the titles, so they are not pushed down when those arrive.
  const own = (kind: ContentHit['kind']) => (items || error ? hits.filter((hit) => hit.kind === kind) : []);
  const groups = [
    { tab: 'movies' as const, title: 'Movies', type: 'movie' as const, entries: titles('movie') },
    { tab: 'tv' as const, title: 'TV shows', type: 'tv' as const, entries: titles('tv') },
  // The kind that TMDB ranks first comes first.
  ].sort((a, b) => (items?.indexOf(a.entries[0]) ?? 0) - (items?.indexOf(b.entries[0]) ?? 0)).sort((a, b) => Number(!a.entries.length) - Number(!b.entries.length));
  const peopleFirst = items?.[0]?.media_type === 'person';
  const peopleGroup = people.length > 0 && (
    <Group title="People" more={() => open('people')}>
      <Rail label="People">
        {people.slice(0, 10).map((person) => <li key={person.id} className="w-28 sm:w-32"><PersonCard person={person} detail={person.known_for_department} sizes="128px" /></li>)}
      </Rail>
    </Group>
  );

  return (
    <div className="min-h-[70vh] space-y-11">
      {error && <LoadError message={error} onRetry={() => { setError(''); setAttempt(attempt + 1); }} />}
      {!items && !error && <CardGridSkeleton count={6} />}
      {items && items.length === 0 && hits.length === 0 && <Nothing query={query} />}
      {peopleFirst && peopleGroup}
      {groups.filter(({ entries }) => entries.length > 0).map(({ tab, title, type, entries }) => (
        <Group key={tab} title={title} more={() => open(tab)}>
          <Rail label={title}>
            {entries.map((entry) => <li key={entry.id} className={RAIL_POSTER}><TitleCard item={entry} type={type} sizes="184px" /></li>)}
          </Rail>
        </Group>
      ))}
      {!peopleFirst && peopleGroup}
      {own('collection').length > 0 && <Group title="Collections"><HitList hits={own('collection').slice(0, 4)} /></Group>}
      {own('article').length > 0 && <Group title="Articles"><HitList hits={own('article').slice(0, 4)} /></Group>}
    </div>
  );
}

interface Props {
  query: string;
  hits: ContentHit[];
  /** Popular titles for the page without a search, loaded by the server. */
  first?: FirstPages;
}

function View({ query, hits, first, tab, leaving }: Props & { tab: Tab; leaving?: boolean }) {
  const router = useRouter();
  const [text, setText] = useState(query);
  const path = (value: string) => (value ? `/search/${encodeURIComponent(value)}` : '/search');
  const withTab = (value: string, next: Tab) => path(value) + (value && next !== 'all' ? `?tab=${next}` : '');

  const open = useCallback((next: Tab) => {
    // Filters belong to one tab, so they are not carried over.
    window.history.pushState(null, '', `${path(query)}${next === 'all' ? '' : `?tab=${next}`}`);
    window.scrollTo({ top: 0 });
  }, [query]);

  const own = hits.filter((hit) => hit.kind === (tab === 'collections' ? 'collection' : 'article'));

  return (
    <div className="wrap pt-7 md:pt-10">
      <h1 className="display text-[1.75rem] break-words md:text-[2.625rem]">{query ? <>Results for &ldquo;{query}&rdquo;</> : 'Search'}</h1>
      <form
        role="search"
        className="mt-5 flex max-w-3xl gap-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim() !== query) router.push(withTab(text.trim(), tab));
        }}
      >
        <div className="relative min-w-0 flex-1">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-lime" />
          <input
            type="text"
            enterKeyHint="search"
            maxLength={100}
            autoComplete="off"
            aria-label="Search movies, TV shows, people, collections and articles"
            placeholder="Movies, shows, people, collections"
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="field h-13 w-full pr-12 pl-12 text-lg"
          />
          {text && (
            <button type="button" aria-label="Clear search" onClick={() => setText('')} className="absolute top-1 right-1 grid size-11 place-items-center text-soft hover:text-lime"><X aria-hidden className="size-5" /></button>
          )}
        </div>
        <Button type="submit" className="h-13 max-sm:px-4">Search</Button>
      </form>

      {query ? (
        <>
          <div role="group" aria-label="Kind of result" data-no-popunder className="no-bar -mx-4 mt-5 mb-8 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-0">
            {TABS.map(({ id, name }) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => open(id)} className={chipClass(tab === id)}>{name}</button>
            ))}
          </div>
          {tab === 'all' && <Everything query={query} hits={hits} open={open} />}
          {tab === 'movies' && <TitleBrowser scope={{ type: 'movie' }} query={query} />}
          {tab === 'tv' && <TitleBrowser scope={{ type: 'tv' }} query={query} />}
          {tab === 'people' && <TitleBrowser scope={{ type: 'all', people: true }} query={query} />}
          {(tab === 'collections' || tab === 'articles') && (own.length ? <HitList hits={own} /> : <Nothing query={query} />)}
        </>
      ) : (
        <div className="mt-10">
          <h2 className="display mb-5 text-xl md:text-2xl">Popular right now</h2>
          {/* On the way to the results page, which makes the request itself. */}
          {leaving ? <CardGridSkeleton /> : <TitleBrowser scope={{ type: 'all' }} first={first} />}
        </div>
      )}
      <NativeBanner className="mt-10" />
    </div>
  );
}

function Interactive(props: Props) {
  const params = useQuery();
  const router = useRouter();
  // The older address "/search?q=dune", which search engines may still use.
  const asked = props.query ? '' : (params.get('q') || '').trim().slice(0, 100);
  useEffect(() => {
    if (asked) router.replace(`/search/${encodeURIComponent(asked)}`);
  }, [asked, router]);
  return <View {...props} tab={TABS.find(({ id }) => id === params.get('tab'))?.id || 'all'} leaving={Boolean(asked)} />;
}

/** The chosen tab is in the address, which only the browser reads. So the page itself can be stored. */
export default function SearchView(props: Props) {
  return (
    <Suspense fallback={<View {...props} tab="all" />}>
      <Interactive {...props} />
    </Suspense>
  );
}
