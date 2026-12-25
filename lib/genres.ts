// Movies and TV shows use different genre numbers in TMDB. This table joins them.
// "|" means "any of these" in a TMDB query. null means TMDB has no such genre.
export interface Genre {
  slug: string;
  name: string;
  movie: string | null;
  tv: string | null;
}

export const GENRES: Genre[] = [
  { slug: 'action', name: 'Action', movie: '28', tv: '10759' },
  { slug: 'adventure', name: 'Adventure', movie: '12', tv: '10759' },
  { slug: 'animation', name: 'Animation', movie: '16', tv: '16' },
  { slug: 'comedy', name: 'Comedy', movie: '35', tv: '35' },
  { slug: 'crime', name: 'Crime', movie: '80', tv: '80' },
  { slug: 'documentary', name: 'Documentary', movie: '99', tv: '99' },
  { slug: 'drama', name: 'Drama', movie: '18', tv: '18' },
  { slug: 'family', name: 'Family', movie: '10751', tv: '10751' },
  { slug: 'fantasy', name: 'Fantasy', movie: '14', tv: '10765' },
  { slug: 'history', name: 'History', movie: '36', tv: null },
  { slug: 'horror', name: 'Horror', movie: '27', tv: null },
  { slug: 'music', name: 'Music', movie: '10402', tv: null },
  { slug: 'mystery', name: 'Mystery', movie: '9648', tv: '9648' },
  { slug: 'romance', name: 'Romance', movie: '10749', tv: null },
  { slug: 'science-fiction', name: 'Science Fiction', movie: '878', tv: '10765' },
  { slug: 'thriller', name: 'Thriller', movie: '53', tv: null },
  { slug: 'tv-movie', name: 'TV Movie', movie: '10770', tv: null },
  { slug: 'war', name: 'War', movie: '10752', tv: '10768' },
  { slug: 'western', name: 'Western', movie: '37', tv: '37' },
  { slug: 'action-adventure', name: 'Action & Adventure', movie: '28|12', tv: '10759' },
  { slug: 'sci-fi-fantasy', name: 'Sci-Fi & Fantasy', movie: '878|14', tv: '10765' },
  { slug: 'war-politics', name: 'War & Politics', movie: '10752', tv: '10768' },
  { slug: 'kids', name: 'Kids', movie: null, tv: '10762' },
  { slug: 'news', name: 'News', movie: null, tv: '10763' },
  { slug: 'reality', name: 'Reality', movie: null, tv: '10764' },
  { slug: 'soap', name: 'Soap', movie: null, tv: '10766' },
  { slug: 'talk', name: 'Talk', movie: null, tv: '10767' },
];

/** Old addresses that must keep working. */
export const GENRE_ALIASES: Record<string, string> = {
  'sci-fi': 'science-fiction',
  scifi: 'science-fiction',
};

export function findGenre(slug: string): Genre | undefined {
  return GENRES.find((genre) => genre.slug === slug);
}

const MOVIE_GENRES = GENRES.slice(0, 19);
const TV_SLUGS = [
  'action-adventure', 'animation', 'comedy', 'crime', 'documentary', 'drama', 'family', 'kids', 'mystery',
  'news', 'reality', 'sci-fi-fantasy', 'soap', 'talk', 'war-politics', 'western',
];

/** The genres to offer in a filter. "all" uses the movie names, which also cover TV. */
export function genresFor(type: 'movie' | 'tv' | 'all'): Genre[] {
  return type === 'tv' ? GENRES.filter((genre) => TV_SLUGS.includes(genre.slug)) : MOVIE_GENRES;
}

const NAMES = {
  movie: new Map(MOVIE_GENRES.map((genre) => [Number(genre.movie), genre.name])),
  tv: new Map(genresFor('tv').map((genre) => [Number(genre.tv), genre.name])),
};

export function genreNames(type: 'movie' | 'tv', ids: number[] = []): string[] {
  return ids.map((id) => NAMES[type].get(id)).filter((name) => name !== undefined);
}
