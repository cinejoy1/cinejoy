'use client';

import RankedCard from '@/components/cards/RankedCard';
import TitleCard from '@/components/cards/TitleCard';
import Rail, { RAIL_POSTER } from '@/components/ui/Rail';
import type { RailTitle } from '@/lib/rail-titles';
import type { MediaType } from '@/lib/tmdb-types';

/**
 * A row of posters. It is a client component so that the page carries each title once, as
 * short data. As server components, all cards were in the page a second time as code.
 */
export default function TitleRail({ label, titles, type, ranked }: {
  label: string;
  titles: RailTitle[];
  /** Left out for rows with both movies and TV shows; the cards then say what they are. */
  type?: MediaType;
  /** A top 10 with large numbers. */
  ranked?: boolean;
}) {
  return (
    <Rail label={label} ordered={ranked}>
      {titles.map((title, index) => (
        <li key={`${title.media_type}-${title.id}`} className={ranked ? undefined : RAIL_POSTER}>
          {ranked
            ? <RankedCard item={title} type={type} rank={index + 1} />
            : <TitleCard item={title} type={type} showType={!type} sizes="184px" />}
        </li>
      ))}
    </Rail>
  );
}
