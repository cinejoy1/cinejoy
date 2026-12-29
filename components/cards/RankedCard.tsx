import TitleCard from '@/components/cards/TitleCard';
import { RAIL_POSTER } from '@/components/ui/Rail';
import { cn } from '@/lib/utils';
import type { MediaType, TitleCard as Title } from '@/lib/tmdb-types';

/** A poster with its place in a top 10. The large number stands behind the left edge of the poster. */
export default function RankedCard({ item, type, rank }: { item: Title; type?: MediaType; rank: number }) {
  const wide = rank > 9;
  return (
    <div className={cn('relative', wide ? 'pl-[8.25rem] sm:pl-[10rem] lg:pl-[11.25rem]' : 'pl-[4rem] sm:pl-[4.75rem] lg:pl-[5.5rem]')}>
      <span className="sr-only">Number {rank}</span>
      {/* As tall as the poster, so the number stands on its lower edge. */}
      <span aria-hidden className="rank-number absolute top-0 left-0 flex h-[13.875rem] items-end text-[9.5rem] sm:h-[15.75rem] sm:text-[11.5rem] lg:h-[17.25rem] lg:text-[13rem]">
        {rank}
      </span>
      <div className={RAIL_POSTER}><TitleCard item={item} type={type} sizes="184px" /></div>
    </div>
  );
}
