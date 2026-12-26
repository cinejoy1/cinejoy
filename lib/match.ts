// The Movie Picker: its questions, and what every answer means for the search.
// Used by the page and, to check what it receives, by the server.
import { findGenre, genresFor } from './genres';
import type { MediaType } from './tmdb-types';

export const QUESTION_IDS = ['type', 'genre', 'mood', 'era', 'time', 'fame'] as const;
export type QuestionId = (typeof QUESTION_IDS)[number];
export type Answers = Partial<Record<QuestionId, string>>;

export interface Option {
  value: string;
  label: string;
  detail?: string;
}

export interface Question {
  id: QuestionId;
  text: string;
  /** Shown on the button that leaves the question open. */
  skip: string;
  options: Option[];
}

/** A feeling, as the genres that usually give it. */
export const MOODS: Record<string, { label: string; detail: string; movie: number[]; tv: number[] }> = {
  laugh: { label: 'Make me laugh', detail: 'Light and funny', movie: [35], tv: [35] },
  thrill: { label: 'Keep me on edge', detail: 'Tension and danger', movie: [53, 27, 80], tv: [80, 9648] },
  think: { label: 'Make me think', detail: 'Ideas and mysteries', movie: [9648, 878, 99], tv: [9648, 10765, 99] },
  move: { label: 'Move me', detail: 'Something with heart', movie: [18, 10749], tv: [18] },
  adventure: { label: 'Take me away', detail: 'Big worlds and action', movie: [12, 28, 14], tv: [10759, 10765] },
  cozy: { label: 'Something cozy', detail: 'Easy for everyone', movie: [10751, 16, 10749], tv: [10751, 16, 35] },
};

interface Era {
  label: string;
  detail?: string;
  from?: number;
  to?: number;
}

export const ERAS: Record<string, Era> = {
  new: { label: 'The last two years', from: new Date().getFullYear() - 1 },
  recent: { label: '2010 or later', from: 2010 },
  millennium: { label: '1990s and 2000s', from: 1990, to: 2009 },
  classic: { label: 'Before 1990', to: 1989 },
};

export const TIMES: Record<MediaType, Record<string, { label: string; detail: string; min?: number; max?: number; miniseries?: boolean }>> = {
  movie: {
    short: { label: 'Under 1h 40m', detail: 'A quick one', max: 100 },
    medium: { label: 'About two hours', detail: '1h 30m to 2h 10m', min: 90, max: 130 },
    long: { label: 'All evening', detail: 'More than 2h 10m', min: 130 },
  },
  tv: {
    short: { label: 'Short episodes', detail: 'Up to 35 minutes', max: 35 },
    long: { label: 'Long episodes', detail: '40 minutes or more', min: 40 },
    mini: { label: 'A miniseries', detail: 'One story that ends', miniseries: true },
  },
};

export const FAME: Record<string, { label: string; detail: string }> = {
  known: { label: 'Something well known', detail: 'Many people have rated it' },
  hidden: { label: 'A lesser-known pick', detail: 'Rated well, by fewer people' },
};

const toOptions = (entries: Record<string, { label: string; detail?: string }>): Option[] =>
  Object.entries(entries).map(([value, { label, detail }]) => ({ value, label, detail }));

/** The questions for the answers so far: genres and length depend on the type. */
export function questionsFor(answers: Answers): Question[] {
  const type = answers.type === 'movie' || answers.type === 'tv' ? answers.type : null;
  const genres = genresFor(type || 'all').filter(({ slug, movie, tv }) => !['tv-movie', 'news', 'talk', 'soap'].includes(slug) && (type || (movie && tv)));
  return [
    { id: 'type', text: 'A movie or a TV show?', skip: 'Either is fine', options: [
      { value: 'movie', label: 'A movie', detail: 'One sitting' }, { value: 'tv', label: 'A TV show', detail: 'Something to follow' },
    ] },
    { id: 'mood', text: 'How do you want to feel?', skip: 'No preference', options: toOptions(MOODS) },
    { id: 'genre', text: 'Any genre in mind?', skip: 'Any genre', options: genres.map(({ slug, name }) => ({ value: slug, label: name })) },
    { id: 'era', text: 'From which years?', skip: 'Any year', options: toOptions(ERAS) },
    // Movies and episodes are measured differently, so this needs a type.
    ...(type ? [{ id: 'time' as const, text: type === 'tv' ? 'What kind of show fits your time?' : 'How much time do you have?', skip: 'It does not matter', options: toOptions(TIMES[type]) }] : []),
    { id: 'fame', text: 'A big name or a quiet find?', skip: 'Both are fine', options: toOptions(FAME) },
  ];
}

/** Keeps only answers that are offered. Anything else in the address or request is dropped. */
export function readAnswers(get: (id: QuestionId) => unknown): Answers {
  const answers: Answers = {};
  for (const id of QUESTION_IDS) {
    const value = get(id);
    const question = questionsFor(answers).find((entry) => entry.id === id);
    if (typeof value === 'string' && question?.options.some((option) => option.value === value)) answers[id] = value;
  }
  return answers;
}

export const labelOf = (id: QuestionId, answers: Answers) =>
  questionsFor(answers).find((question) => question.id === id)?.options.find(({ value }) => value === answers[id])?.label || '';

/** TMDB search values for one type. null when the chosen genre does not exist for it. */
export function searchFor(answers: Answers, type: MediaType) {
  const genre = answers.genre ? findGenre(answers.genre)?.[type] : undefined;
  if (genre === null) return null;
  const era: Partial<Era> = answers.era ? ERAS[answers.era] : {};
  const time = answers.time && answers.type === type ? TIMES[type][answers.time] : undefined;
  const mood = answers.mood ? MOODS[answers.mood][type] : [];
  const tv = type === 'tv';
  // TV shows get far fewer votes than movies.
  const votes = answers.fame === 'known' ? { min: tv ? 1000 : 4000 } : answers.fame === 'hidden' ? { min: tv ? 60 : 150, max: tv ? 400 : 1200 } : { min: tv ? 150 : 500 };
  const date = tv ? 'first_air_date' : 'primary_release_date';
  return {
    // TMDB cannot combine "this genre" with "one of these", so a chosen genre comes first and the mood then decides the order.
    with_genres: genre || mood.join('|'),
    [`${date}.gte`]: era.from && `${era.from}-01-01`,
    [`${date}.lte`]: era.to && `${era.to}-12-31`,
    'with_runtime.gte': time?.min ?? (time?.max ? 10 : undefined),
    'with_runtime.lte': time?.max,
    with_type: time?.miniseries ? 2 : undefined,
    'vote_count.gte': votes.min,
    'vote_count.lte': votes.max,
    'vote_average.gte': answers.fame === 'hidden' ? 6.8 : 5.8,
    sort_by: 'popularity.desc',
  };
}
