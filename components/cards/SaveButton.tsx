'use client';

import { useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import { sameTitle, setSaved, type SavedTitle } from '@/lib/saved-titles';
import { useSaved } from '@/lib/use-saved';
import { cn } from '@/lib/utils';

const FAILED = 'Your browser did not allow saving this. Private mode or full storage can cause it.';

/** Adds a title to the watchlist, or removes it. "corner" is the small version on posters. */
export default function SaveButton({ title, look = 'corner', className }: {
  title: SavedTitle; look?: 'corner' | 'primary' | 'secondary' | 'glass'; className?: string;
}) {
  const saved = useSaved('watchlist')?.some((entry) => sameTitle(entry, title)) ?? false;
  const [failed, setFailed] = useState(false);
  const toggle = () => setFailed(!setSaved('watchlist', title, !saved));
  const Icon = saved ? BookmarkCheck : Bookmark;

  if (look === 'corner') {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        aria-label={`${saved ? 'Remove from' : 'Add to'} watchlist: ${title.title}`}
        title={failed ? FAILED : saved ? 'Remove from watchlist' : 'Add to watchlist'}
        className={cn(
          'absolute top-0 right-0 z-10 grid size-11 place-items-center rounded-tr-art rounded-bl-art transition',
          saved ? 'bg-lime text-ink' : 'bg-black/65 text-white hover:text-lime pointer-fine:opacity-0 pointer-fine:group-hover/card:opacity-100 pointer-fine:focus-visible:opacity-100',
          className,
        )}
      >
        <Icon aria-hidden className="size-[1.125rem]" />
      </button>
    );
  }
  return (
    <>
      <button type="button" onClick={toggle} aria-pressed={saved} className={buttonClass({ variant: look }, className)}>
        <Icon aria-hidden />
        {saved ? 'In your watchlist' : 'Add to watchlist'}
      </button>
      {failed && <p role="status" className="basis-full text-sm text-warn">{FAILED}</p>}
    </>
  );
}
