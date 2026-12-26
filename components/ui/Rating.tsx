import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

/** TMDB average. Says so when nobody has voted yet, instead of showing 0. */
export default function Rating({ value, votes, className }: { value?: number; votes?: number; className?: string }) {
  if (!value || votes === 0) return <span className={cn('text-mute', className)}>Not rated</span>;
  return (
    <span className={cn('inline-flex items-center gap-1 font-semibold text-white tabular-nums', className)}>
      <Star aria-hidden className="size-[0.9em] fill-lime text-lime" />
      <span className="sr-only">TMDB rating: </span>
      {value.toFixed(1)}
    </span>
  );
}
