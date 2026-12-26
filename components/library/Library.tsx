'use client';

import { useState } from 'react';
import { Bookmark, Heart, History, Trash2, X } from 'lucide-react';
import TitleCard from '@/components/cards/TitleCard';
import { Button, ButtonLink } from '@/components/ui/Button';
import { chipClass } from '@/components/ui/Chip';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import { CardGridSkeleton } from '@/components/ui/Skeleton';
import { clearSaved, setSaved, type SavedList, type SavedTitle } from '@/lib/saved-titles';
import type { MediaType } from '@/lib/tmdb-types';
import { useSaved } from '@/lib/use-saved';

const TABS = [
  { id: 'watchlist', name: 'Watchlist', Icon: Bookmark, empty: 'Your watchlist is empty', text: 'Press the bookmark on any poster, and the title waits for you here.' },
  { id: 'favorites', name: 'Favorites', Icon: Heart, empty: 'No favorites yet', text: 'Press the heart on a movie or show page to keep the ones you love together.' },
  { id: 'recent', name: 'History', Icon: History, empty: 'Nothing viewed yet', text: 'The last 20 movies and shows you open are listed here.' },
] as const;

const SORTS = {
  added: ['Recently added', () => 0],
  title: ['Title, A to Z', (a: SavedTitle, b: SavedTitle) => a.title.localeCompare(b.title)],
  rating: ['Highest rated', (a: SavedTitle, b: SavedTitle) => b.vote_average - a.vote_average],
  year: ['Newest release', (a: SavedTitle, b: SavedTitle) => b.release_date.localeCompare(a.release_date)],
} as const;

export default function Library() {
  const [tab, setTab] = useState<SavedList>('watchlist');
  const [type, setType] = useState<MediaType | ''>('');
  const [sort, setSort] = useState<keyof typeof SORTS>('added');
  const [asking, setAsking] = useState(false);
  const [removed, setRemoved] = useState<{ list: SavedList; title: SavedTitle } | null>(null);
  const lists = { watchlist: useSaved('watchlist'), favorites: useSaved('favorites'), recent: useSaved('recent') };
  const titles = lists[tab];
  const { name, Icon, empty, text } = TABS.find(({ id }) => id === tab)!;

  // History is stored newest first, the other lists newest last.
  const ordered = tab === 'recent' ? [...(titles || [])] : [...(titles || [])].reverse();
  const shown = ordered.filter((title) => !type || title.media_type === type).sort(SORTS[sort][1]);
  const remove = (title: SavedTitle) => {
    if (setSaved(tab, title, false)) setRemoved({ list: tab, title });
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2.5">
        <div role="group" aria-label="Your lists" className="flex flex-wrap gap-2">
          {TABS.map(({ id, name: label }) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); setType(''); setRemoved(null); }} className={chipClass(tab === id)}>
              {label}{lists[id] && <span className="tabular-nums opacity-75">{lists[id].length}</span>}
            </button>
          ))}
        </div>
        {Boolean(titles?.length) && (
          <div className="flex flex-wrap items-center gap-2.5 max-sm:w-full sm:ml-auto">
            <select aria-label="Type" value={type} onChange={(event) => setType(event.target.value as MediaType | '')} className="field select max-sm:flex-1">
              <option value="">Movies and TV</option><option value="movie">Movies</option><option value="tv">TV shows</option>
            </select>
            <select aria-label="Sort by" value={sort} onChange={(event) => setSort(event.target.value as keyof typeof SORTS)} className="field select max-sm:flex-1">
              {Object.entries(SORTS).map(([id, [label]]) => <option key={id} value={id}>{id === 'added' && tab === 'recent' ? 'Recently viewed' : label}</option>)}
            </select>
            <Button variant="secondary" size="icon" aria-label={`Clear ${name.toLowerCase()}`} title={`Clear ${name.toLowerCase()}`} onClick={() => setAsking(true)}><Trash2 aria-hidden /></Button>
          </div>
        )}
      </div>

      <p role="status" className={removed ? 'mb-5 flex flex-wrap items-center gap-x-4 rounded-ctl border border-line bg-card px-4 py-1.5 text-[0.9375rem]' : 'sr-only'}>
        {removed && (
          <>
            <span>{removed.title.title} was removed.</span>
            <button type="button" onClick={() => { setSaved(removed.list, removed.title, true); setRemoved(null); }} className="py-1.5 font-semibold text-lime hover:text-lime-hi">Undo</button>
          </>
        )}
      </p>

      {titles === null ? <CardGridSkeleton count={6} /> : shown.length > 0 ? (
        <ul className="poster-grid">
          {shown.map((title) => (
            <li key={`${title.media_type}-${title.id}`}>
              <TitleCard
                item={title}
                type={title.media_type}
                showType
                action={(
                  <button type="button" aria-label={`Remove from ${name.toLowerCase()}: ${title.title}`} title="Remove" onClick={() => remove(title)} className="absolute top-0 right-0 z-10 grid size-11 place-items-center rounded-tr-art rounded-bl-art bg-black/70 text-white transition-colors hover:text-lime">
                    <X aria-hidden className="size-[1.125rem]" />
                  </button>
                )}
              />
            </li>
          ))}
        </ul>
      ) : titles.length > 0 ? (
        <EmptyState Icon={Icon} title={type === 'tv' ? 'No TV shows in this list' : 'No movies in this list'} text="Choose the other type to see what you saved."><Button variant="secondary" onClick={() => setType('')}>Show everything</Button></EmptyState>
      ) : (
        <EmptyState Icon={Icon} title={empty} text={text}>
          <ButtonLink href="/movies">Browse movies</ButtonLink>
          <ButtonLink href="/match" variant="secondary">Try the Movie Picker</ButtonLink>
        </EmptyState>
      )}

      {asking && (
        <Modal label={`Clear your ${name.toLowerCase()}?`} header onClose={() => setAsking(false)} className="w-[min(28rem,calc(100vw-1.5rem))]">
          <div className="p-5">
            <p className="text-soft">This removes {titles?.length === 1 ? 'the only title' : `all ${titles?.length} titles`} from this list. It cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setAsking(false)}>Keep them</Button>
              <Button onClick={() => { clearSaved(tab); setRemoved(null); setAsking(false); }}>Clear list</Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
