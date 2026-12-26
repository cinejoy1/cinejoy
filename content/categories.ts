// All categories in one place. To add one, add a line here and use its key in a
// list or article file.
export const LIST_CATEGORIES = {
  people: {
    name: 'Actors & Filmographies',
    description: 'The best work of one person, picked and put in order.',
  },
  'movies-like': {
    name: 'Movies Like',
    description: 'Loved a film? Start here for what to watch after it.',
  },
  best: {
    name: 'Best Of',
    description: 'Standout titles from one genre, theme or year.',
  },
} as const;

export const ARTICLE_CATEGORIES = {
  'movie-guides': { name: 'Movie Guides' },
  'box-office-stories': { name: 'Box Office Stories' },
  'tv-shows': { name: 'TV Shows' },
} as const;

export type ListCategory = keyof typeof LIST_CATEGORIES;
export type ArticleCategory = keyof typeof ARTICLE_CATEGORIES;
