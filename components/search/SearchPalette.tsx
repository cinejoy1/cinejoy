'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import TmdbImage from '@/components/ui/TmdbImage';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import type { FeedItem } from '@/lib/browse';
import { catalogGet } from '@/lib/catalog-api';
import type { ContentIndex } from '@/lib/content';
import { searchContent } from '@/lib/content-search';
import { yearOf } from '@/lib/format';
import { tmdbImage } from '@/lib/images';
import { personHref, titleHref } from '@/lib/links';
import type { Page } from '@/lib/tmdb-types';
import { cn } from '@/lib/utils';

interface Option {
  key: string;
  group: string;
  title: string;
  detail: string;
  href: string;
  image?: string;
}

const WAIT_MS = 400;
const GROUPS = ['Movies & TV shows', 'People', 'Collections & articles'];

const SHORTCUTS: Option[] = [
  ['Trending movies this week', '/movies?sort=trending'],
  ['Top rated TV shows', '/tv?sort=rating'],
  ['Browse all genres', '/discover'],
  ['Pick a movie for tonight', '/match'],
  ['Collections', '/list'],
].map(([title, href]) => ({ key: href, group: 'Try one of these', title, detail: '', href }));

function toOption(item: FeedItem): Option | null {
  if (item.media_type === 'person') {
    return {
      key: `person-${item.id}`, group: GROUPS[1], title: item.name || '', detail: item.known_for_department || 'Person',
      href: personHref(item), image: item.profile_path ? tmdbImage(item.profile_path, 'w92') : undefined,
    };
  }
  if (item.media_type !== 'movie' && item.media_type !== 'tv') return null;
  return {
    key: `${item.media_type}-${item.id}`, group: GROUPS[0], title: item.title || item.name || '',
    detail: [item.media_type === 'tv' ? 'TV show' : 'Movie', yearOf(item.release_date || item.first_air_date)].filter(Boolean).join(', '),
    href: titleHref(item, item.media_type), image: item.poster_path ? tmdbImage(item.poster_path, 'w92') : undefined,
  };
}

/** Search box with suggestions. Works fully with the keyboard: arrows, Enter and Escape. */
export default function SearchPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [found, setFound] = useState<{ query: string; items: FeedItem[]; failed: boolean } | null>(null);
  const [content, setContent] = useState<ContentIndex>([]);
  const [active, setActive] = useState(-1);
  const query = text.trim();
  const searchable = query.length > 1;

  useEffect(() => {
    input.current?.focus();
    // Only an extra: without it the box still finds movies, shows and people.
    fetch('/api/content').then((res) => (res.ok ? res.json() : [])).then(setContent).catch(() => {});
  }, []);

  useEffect(() => {
    if (!searchable) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      catalogGet<Page<FeedItem>>('search/multi', { query, page: 1 }, controller.signal)
        .then((data) => setFound({ query, items: data.results, failed: false }))
        .catch(() => !controller.signal.aborted && setFound({ query, items: [], failed: true }));
    }, WAIT_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchable]);

  const options = useMemo<Option[]>(() => {
    if (!searchable) return SHORTCUTS;
    const all = (found?.items || []).map(toOption).filter((option) => option !== null);
    const own = searchContent(content, query).slice(0, 3).map((hit): Option => ({
      key: hit.href, group: GROUPS[2], title: hit.title, detail: hit.detail, href: hit.href, image: hit.image,
    }));
    return [
      ...all.filter(({ group }) => group === GROUPS[0]).slice(0, 5),
      ...all.filter(({ group }) => group === GROUPS[1]).slice(0, 3),
      ...own,
      { key: 'all', group: '', title: `See all results for "${query}"`, detail: '', href: `/search/${encodeURIComponent(query)}` },
    ];
  }, [content, found, query, searchable]);

  const go = ({ href, group }: Pick<Option, 'href' | 'group'>) => {
    onClose();
    // Titles and people are full page loads, like their cards: the CDN already holds those pages.
    if (group === GROUPS[0] || group === GROUPS[1]) window.location.assign(href);
    else router.push(href);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = active < 0 && step < 0 ? options.length - 1 : (active + step + options.length) % options.length;
    setActive(next);
    document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' });
  };

  const waiting = searchable && found?.query !== query;
  const nothing = searchable && !waiting && options.length === 1;

  return (
    <Modal label="Search" onClose={onClose} className="mt-3 max-h-[min(44rem,calc(100dvh-1.5rem))] w-[min(42rem,calc(100vw-1.5rem))] md:mt-20">
      <form
        role="search"
        className="flex shrink-0 items-center gap-3 border-b border-line pr-14 pl-4 md:pl-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (active >= 0) go(options[active]);
          else if (query) go({ href: `/search/${encodeURIComponent(query)}`, group: '' });
        }}
      >
        <Search aria-hidden className="size-5 shrink-0 text-lime" />
        <input
          ref={input}
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          role="combobox"
          aria-label="Search movies, TV shows, people, collections and articles"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          placeholder="Movies, shows, people, collections"
          maxLength={100}
          value={text}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            setText(event.target.value);
            setActive(-1);
          }}
          className="h-15 w-full bg-transparent text-lg text-white outline-none placeholder:text-mute"
        />
      </form>

      <div className="overflow-y-auto p-2 pb-3">
        <p role="status" className={cn('px-3 text-sm text-soft', (waiting || nothing || found?.failed) && searchable ? 'py-2.5' : 'sr-only')}>
          {!searchable ? '' : waiting ? 'Searching…'
            : found?.failed ? 'Suggestions are not available right now. You can still open the results page.'
            : nothing ? `No suggestions for "${query}".` : `${options.length - 1} suggestions`}
        </p>
        <ul id={listId} role="listbox" aria-label="Suggestions">
          {options.map((option, index) => (
            <li key={option.key} role="presentation">
              {option.group && option.group !== options[index - 1]?.group && (
                <p role="presentation" className="px-3 pt-3 pb-1.5 text-sm font-semibold text-mute">{option.group}</p>
              )}
              <div
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                onMouseMove={() => active !== index && setActive(index)}
                onClick={() => go(option)}
                className={cn('flex min-h-12 cursor-pointer items-center gap-3 rounded-ctl px-3 py-1.5', index === active && 'bg-raised', option.key === 'all' && 'font-semibold text-lime')}
              >
                {searchable && option.key !== 'all' && (
                  <span className="relative h-14 w-10 shrink-0 overflow-hidden rounded bg-raised">
                    {option.image && <TmdbImage src={option.image} alt="" fill sizes="40px" className="object-cover" />}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{option.title}</span>
                  {option.detail && <span className="block truncate text-sm text-soft">{option.detail}</span>}
                </span>
                {(!searchable || option.key === 'all') && <ArrowRight aria-hidden className="size-4 shrink-0 text-mute" />}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
