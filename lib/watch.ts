// Everything about watching a title is in this file and in WhereToWatch.tsx.
import type { MediaType } from './tmdb-types';

/*
 * The existing "Watch Now" links. What they should point to is still the owner's
 * decision (number 1), so they work exactly as before the redesign.
 */
const PLAYER = 'https://play.flixtor.plus';

export const watchNowHref = (type: MediaType, id: number) => `${PLAYER}/${type}/${id}`;
export const episodeHref = (showId: number, season: number, episode: number) => `${PLAYER}/tv/${showId}?s=${season}&e=${episode}`;

/** A service where a title can legally be streamed, rented or bought. */
export interface WatchOffer {
  service: string;
  kind: 'stream' | 'rent' | 'buy';
  url: string;
}

/**
 * Prepared for later. It returns nothing until a verified source of offers is
 * chosen, and the "Where to watch" section stays hidden while it is empty.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- the future source needs both
export function getWatchOffers(type: MediaType, id: number): WatchOffer[] {
  return [];
}
