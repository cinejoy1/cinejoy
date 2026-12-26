'use server';

import { findGenre } from '@/lib/genres';
import { ERAS, labelOf, MOODS, readAnswers, searchFor, type Answers, type QuestionId } from '@/lib/match';
import { tmdb, today, toCard } from '@/lib/server/tmdb';
import type { MediaType, Movie, Page } from '@/lib/tmdb-types';

export interface Pick {
  title: Movie;
  /** Why it was suggested. Every line is checked against the title's own data. */
  reasons: string[];
}

export interface PickResult {
  picks: Pick[];
  /** Answers that had to be ignored, because nothing fitted all of them. */
  ignored: QuestionId[];
}

const WANTED = 18;
const PAGES = 2;
// The first of these is given up first when nothing fits.
const LEAST_IMPORTANT: QuestionId[] = ['fame', 'time', 'era', 'mood', 'genre'];

async function search(answers: Answers, type: MediaType, excluded: Set<number>): Promise<Movie[]> {
  const params = searchFor(answers, type);
  if (!params) return [];
  const newest = type === 'tv' ? 'first_air_date.lte' : 'primary_release_date.lte';
  const found: Movie[] = [];
  for (let page = 1; page <= PAGES + 3 && found.length < WANTED * 1.5; page++) {
    const data = await tmdb<Page<Movie>>(`discover/${type}`, {
      language: 'en-US', include_adult: false, ...params, [newest]: params[newest as keyof typeof params] || today(), page,
    });
    // TV has separate numbering, so the page sends TV ids as negative numbers.
    found.push(...data.results.filter((item) => item.poster_path && !excluded.has(type === 'tv' ? -item.id : item.id)).map((item) => toCard(item, type)));
    if (page >= data.total_pages) break;
  }
  return found;
}

function fitsMood(title: Movie, answers: Answers): boolean {
  const wanted = answers.mood ? MOODS[answers.mood][title.media_type!] : [];
  return wanted.some((id) => title.genre_ids?.includes(id));
}

function reasonsFor(title: Movie, answers: Answers, used: Answers): string[] {
  const type = title.media_type!;
  const reasons: string[] = [];
  const genre = used.genre && findGenre(used.genre);
  if (genre) reasons.push(`Its genre is ${genre.name}, as you asked.`);
  if (answers.mood && fitsMood(title, answers)) reasons.push(`Its genres match "${MOODS[answers.mood].label}".`);
  if (used.era) reasons.push(`It came out in ${title.release_date.slice(0, 4)}, within "${ERAS[used.era].label}".`);
  if (used.time) reasons.push(`Its length fits "${labelOf('time', used)}".`);
  if (title.vote_count) {
    const votes = `${title.vote_average.toFixed(1)} out of 10 from ${title.vote_count.toLocaleString('en-US')} votes on TMDB`;
    reasons.push(used.fame === 'hidden' ? `Lesser known, but rated ${votes}.` : `Rated ${votes}.`);
  }
  if (reasons.length === 1) reasons.unshift(`It is one of the most popular ${type === 'tv' ? 'shows' : 'movies'} on TMDB right now.`);
  return reasons;
}

/** Returns null when the movie data could not be loaded. */
export async function pickTitles(given: Answers, excludedIds: number[]): Promise<PickResult | null> {
  // Server actions can be called by anyone, so the input is checked here.
  const answers = readAnswers((id) => given?.[id]);
  const excluded = new Set((Array.isArray(excludedIds) ? excludedIds : []).slice(0, 1000).filter(Number.isInteger));
  const types: MediaType[] = answers.type ? [answers.type as MediaType] : ['movie', 'tv'];

  try {
    const used = { ...answers };
    const ignored: QuestionId[] = [];
    let found: Movie[][] = [];
    for (const next of [null, ...LEAST_IMPORTANT.filter((id) => answers[id])]) {
      if (next) {
        delete used[next];
        ignored.push(next);
      }
      found = await Promise.all(types.map((type) => search(used, type, excluded)));
      if (found.some((list) => list.length > 0)) break;
    }

    // Best first: the mood, then the rating. Position in TMDB's popularity order breaks ties.
    const ranked = found.map((list) => list
      .map((title, index) => ({ title, points: (fitsMood(title, answers) ? 2 : 0) + title.vote_average - index * 0.05 }))
      .sort((a, b) => b.points - a.points)
      .map(({ title }) => title));
    // With both types, movies and shows take turns.
    const mixed = Array.from({ length: Math.max(...ranked.map((list) => list.length)) }, (_, index) => ranked.map((list) => list[index])).flat();
    return {
      picks: mixed.filter(Boolean).slice(0, WANTED).map((title) => ({ title, reasons: reasonsFor(title, answers, used) })),
      ignored,
    };
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Movie Picker failed');
    return null;
  }
}
