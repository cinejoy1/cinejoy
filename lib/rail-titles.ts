import type { MediaType, TitleCard } from './tmdb-types';

/** What a poster card shows and what the watchlist saves. Nothing else is sent to the browser. */
export type RailTitle = Pick<TitleCard, 'id' | 'title' | 'poster_path' | 'vote_average' | 'vote_count' | 'release_date'> & { media_type?: MediaType };

/** "mixed" keeps the type of each title, for rows that hold both movies and TV shows. */
export function railTitles(titles: TitleCard[], mixed = false): RailTitle[] {
  return titles.map((item) => ({
    id: item.id,
    title: item.title || item.name,
    poster_path: item.poster_path,
    vote_average: item.vote_average,
    vote_count: item.vote_count,
    release_date: item.release_date || item.first_air_date,
    ...(mixed && { media_type: item.media_type as MediaType }),
  }));
}
