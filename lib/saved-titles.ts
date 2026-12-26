// Watchlist, favorites and history, kept in this browser only (localStorage).
// Every read is checked, so damaged data can never break a page.
import { mediaTypeOf } from './links';
import type { MediaType } from './tmdb-types';

export type SavedList = 'watchlist' | 'favorites' | 'recent';

export interface SavedTitle {
  id: number;
  media_type: MediaType;
  title: string;
  poster_path: string | null;
  vote_average: number;
  release_date: string;
}

const RECENT_LIMIT = 20;
const SKIPPED_KEY = 'wtw_skippedMovies';
const CHANGED = 'cinejoy:saved';
// The names from before the rebrand are kept, so existing lists are not lost.
const keyOf = (list: SavedList) => `wtw_${list}`;

/** Accepts any title-shaped value, including entries saved by older versions. */
export function toSavedTitle(value: unknown, type?: MediaType): SavedTitle | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const id = Number(item.id);
  const title = typeof item.title === 'string' && item.title ? item.title : item.name;
  if (!Number.isInteger(id) || id <= 0 || typeof title !== 'string' || !title) return null;
  const date = item.release_date || item.first_air_date;
  return {
    id,
    media_type: type || mediaTypeOf(item as unknown as Parameters<typeof mediaTypeOf>[0]),
    title,
    poster_path: typeof item.poster_path === 'string' ? item.poster_path : null,
    vote_average: typeof item.vote_average === 'number' ? item.vote_average : 0,
    release_date: typeof date === 'string' ? date : '',
  };
}

export function sameTitle(a: SavedTitle, b: SavedTitle): boolean {
  // Movies and TV shows have separate numbering, so the id alone is not enough.
  return a.id === b.id && a.media_type === b.media_type;
}

export function readSaved(list: SavedList): SavedTitle[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(keyOf(list)) || '[]');
    if (!Array.isArray(data)) return [];
    return data.map((entry) => toSavedTitle(entry)).filter((entry) => entry !== null);
  } catch {
    return [];
  }
}

/** Tells every button and counter on the page that a list changed, also from another tab. */
export function onSavedChange(run: () => void): () => void {
  window.addEventListener(CHANGED, run);
  window.addEventListener('storage', run);
  return () => {
    window.removeEventListener(CHANGED, run);
    window.removeEventListener('storage', run);
  };
}

/** The stored text. Comparing it is enough to know whether a list changed. */
export function savedText(list: SavedList): string {
  try {
    return localStorage.getItem(keyOf(list)) || '';
  } catch {
    return '';
  }
}

/** Returns false when the browser refuses to store data (full or blocked). */
function write(list: SavedList, titles: SavedTitle[]): boolean {
  try {
    localStorage.setItem(keyOf(list), JSON.stringify(titles));
    window.dispatchEvent(new Event(CHANGED));
    return true;
  } catch {
    return false;
  }
}

export function isSaved(list: SavedList, title: SavedTitle): boolean {
  return readSaved(list).some((entry) => sameTitle(entry, title));
}

export function setSaved(list: SavedList, title: SavedTitle, saved: boolean): boolean {
  const others = readSaved(list).filter((entry) => !sameTitle(entry, title));
  return write(list, saved ? [...others, title] : others);
}

export function addRecent(title: SavedTitle): void {
  const others = readSaved('recent').filter((entry) => !sameTitle(entry, title));
  write('recent', [title, ...others].slice(0, RECENT_LIMIT));
}

export function clearSaved(list: SavedList): boolean {
  return write(list, []);
}

/** Ids of movies skipped in the Movie Picker. */
export function readSkipped(): number[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(SKIPPED_KEY) || '[]');
    return Array.isArray(data) ? data.filter((id) => Number.isInteger(id)) : [];
  } catch {
    return [];
  }
}

export function writeSkipped(ids: number[]): void {
  try {
    localStorage.setItem(SKIPPED_KEY, JSON.stringify(ids.slice(-500)));
  } catch {
    // Not saved: skipped movies may be suggested again on the next visit.
  }
}
