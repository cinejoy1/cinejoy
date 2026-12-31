'use client';

import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import { chipClass } from '@/components/ui/Chip';
import { LANGUAGES, RATINGS, SORT_NAMES, sortsFor, type BrowseScope, type Filters } from '@/lib/browse';
import { findGenre, genresFor } from '@/lib/genres';
import { cn } from '@/lib/utils';

const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: 60 }, (_, index) => String(thisYear - index));
const TYPES = [{ id: 'all', name: 'All' }, { id: 'movie', name: 'Movies' }, { id: 'tv', name: 'TV shows' }] as const;

interface Props {
  scope: BrowseScope;
  filters: Filters;
  onChange: (next: Filters) => void;
  /** Adds a text search. Pages about one genre or theme do not have it. */
  searchable?: boolean;
}

export default function FilterBar({ scope, filters, onChange, searchable }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(filters.q);
  const set = (part: Partial<Filters>) => {
    const next = { ...filters, ...part };
    // An order that the new view does not have falls back to its first one.
    const sorts = sortsFor(scope, next);
    onChange({ ...next, sort: sorts.includes(next.sort) ? next.sort : sorts[0] });
  };

  const fields = [
    ...(scope.genre ? [] : [{ name: 'genre' as const, label: 'Genre', any: 'All genres', options: genresFor(filters.type).map(({ slug, name }) => ({ id: slug, name })) }]),
    { name: 'year' as const, label: filters.type === 'tv' ? 'First aired' : 'Year', any: 'Any year', options: YEARS.map((id) => ({ id, name: id })) },
    { name: 'rating' as const, label: 'Rating', any: 'Any rating', options: RATINGS.map((id) => ({ id, name: `${id} and up` })) },
    { name: 'lang' as const, label: 'Language', any: 'Any language', options: LANGUAGES },
  ];
  const nameOf = (field: (typeof fields)[number]) =>
    field.options.find(({ id }) => id === filters[field.name])?.name || findGenre(filters[field.name])?.name || filters[field.name];
  const active = fields.filter(({ name }) => filters[name]);
  const hasTypes = scope.type === 'all' && (!scope.genre || (scope.genre.movie && scope.genre.tv));

  return (
    <div data-no-popunder className="mb-6 md:mb-8">
      <div className="flex flex-wrap gap-2.5">
        {hasTypes && (
          <div role="group" aria-label="Type" className="flex rounded-ctl border border-line bg-card p-1 max-sm:w-full">
            {TYPES.map(({ id, name }) => (
              <button key={id} type="button" aria-pressed={filters.type === id} onClick={() => set({ type: id })} className={cn('h-9 flex-1 rounded-md px-4 text-sm font-semibold whitespace-nowrap transition-colors', filters.type === id ? 'bg-lime text-ink' : 'text-soft hover:text-white')}>
                {name}
              </button>
            ))}
          </div>
        )}
        {searchable && (
          <form
            role="search"
            className="relative min-w-0 grow basis-full sm:basis-64 lg:max-w-md"
            onSubmit={(event) => {
              event.preventDefault();
              set({ q: text.trim() });
            }}
          >
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-[1.125rem] -translate-y-1/2 text-mute" />
            <input
              type="text"
              enterKeyHint="search"
              maxLength={100}
              value={text}
              onChange={(event) => setText(event.target.value)}
              aria-label={filters.type === 'tv' ? 'Search TV shows by title' : 'Search movies by title'}
              placeholder={filters.type === 'tv' ? 'Search TV shows by title' : 'Search movies by title'}
              className="field w-full pr-12 pl-11"
            />
            {(text || filters.q) && (
              <button type="button" aria-label="Clear search" onClick={() => { setText(''); if (filters.q) set({ q: '' }); }} className="absolute top-0 right-0 grid size-11 place-items-center text-soft hover:text-lime">
                <X aria-hidden className="size-4" />
              </button>
            )}
          </form>
        )}
        <button type="button" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)} className={buttonClass({ variant: 'secondary' }, 'grow md:hidden')}>
          <SlidersHorizontal aria-hidden />
          Filters{active.length > 0 && ` (${active.length})`}
        </button>
        <label className="grow md:order-last md:ml-auto md:grow-0">
          <span className="sr-only">Sort by</span>
          <select value={filters.sort} onChange={(event) => set({ sort: event.target.value as Filters['sort'] })} className="field select w-full">
            {sortsFor(scope, filters).map((id) => <option key={id} value={id}>{SORT_NAMES[id]}</option>)}
          </select>
        </label>
        <div id="filters" className={cn('grid w-full grid-cols-2 gap-2.5 md:flex md:w-auto', !open && 'max-md:hidden')}>
          {fields.map((field) => (
            <label key={field.name}>
              <span className="mb-1 block text-sm text-soft md:sr-only">{field.label}</span>
              <select
                value={filters[field.name]}
                onChange={(event) => set({ [field.name]: event.target.value })}
                className={cn('field select w-full md:max-w-44', filters[field.name] && 'border-lime text-lime')}
              >
                <option value="">{field.any}</option>
                {field.options.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                {/* A value from the address that this list does not offer. */}
                {filters[field.name] && !field.options.some(({ id }) => id === filters[field.name]) && <option value={filters[field.name]}>{nameOf(field)}</option>}
              </select>
            </label>
          ))}
        </div>
      </div>

      {active.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {active.map((field) => (
            <button key={field.name} type="button" aria-label={`Remove filter: ${field.label}, ${nameOf(field)}`} onClick={() => set({ [field.name]: '' })} className={chipClass(false, 'border-lime/50 text-white')}>
              {field.name === 'rating' ? `Rated ${nameOf(field)}` : nameOf(field)}
              <X aria-hidden className="size-3.5 text-lime" />
            </button>
          ))}
          {active.length > 1 && (
            <button type="button" onClick={() => set({ genre: '', year: '', rating: '', lang: '' })} className="h-9 px-2 text-sm font-semibold text-lime hover:text-lime-hi">Clear all</button>
          )}
        </div>
      )}
    </div>
  );
}
