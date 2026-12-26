'use client';

import { useEffect } from 'react';
import FavoriteButton from '@/components/cards/FavoriteButton';
import SaveButton from '@/components/cards/SaveButton';
import CopyButton from '@/components/ui/CopyButton';
import { addRecent, type SavedTitle } from '@/lib/saved-titles';

/** Watchlist, favorites and copy link. Also adds the title to the visitor's history. */
export default function TitleActions({ title }: { title: SavedTitle }) {
  // The number and type identify a title; the object itself is new on every render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => addRecent(title), [title.id, title.media_type]);
  return (
    <>
      <SaveButton title={title} look="glass" />
      <FavoriteButton title={title} variant="glass" />
      <CopyButton label="Copy link" variant="glass" iconOnly />
    </>
  );
}
