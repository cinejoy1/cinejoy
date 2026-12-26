'use client';

import { useState } from 'react';
import { Heart } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import { sameTitle, setSaved, type SavedTitle } from '@/lib/saved-titles';
import { useSaved } from '@/lib/use-saved';

export default function FavoriteButton({ title, variant = 'secondary' }: { title: SavedTitle; variant?: 'secondary' | 'glass' }) {
  const favorite = useSaved('favorites')?.some((entry) => sameTitle(entry, title)) ?? false;
  const [failed, setFailed] = useState(false);
  const label = favorite ? 'Remove from favorites' : 'Add to favorites';
  return (
    <button
      type="button"
      aria-pressed={favorite}
      aria-label={`${label}: ${title.title}`}
      title={failed ? 'Your browser did not allow saving this.' : label}
      onClick={() => setFailed(!setSaved('favorites', title, !favorite))}
      className={buttonClass({ variant, size: 'icon' })}
    >
      <Heart aria-hidden className={favorite ? 'fill-current' : ''} />
    </button>
  );
}
