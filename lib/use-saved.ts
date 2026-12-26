'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { onSavedChange, readSaved, savedText, type SavedList, type SavedTitle } from './saved-titles';

/** One of the visitor's lists. null until the browser has been asked: the server cannot know it. */
export function useSaved(list: SavedList): SavedTitle[] | null {
  const text = useSyncExternalStore<string | null>(onSavedChange, () => savedText(list), () => null);
  // "text" only says that something changed. readSaved() checks every entry.
  return useMemo(() => (text === null ? null : readSaved(list)), [list, text]);
}
