export const TMDB_IMAGES = 'https://image.tmdb.org/t/p/';

// Widths that TMDB offers for posters, portraits and scenes alike.
const WIDTHS = [92, 154, 185, 300, 342, 500, 780, 1280];

/** Address of a TMDB picture. "size" is one of TMDB's fixed widths. */
export function tmdbImage(path: string, size: 'w92' | 'w185' | 'w342' | 'w500' | 'w780' | 'w1280'): string {
  return `${TMDB_IMAGES}${size}${path}`;
}

/** The same picture in the smallest size that fills "width". The size in "src" is the largest one used. */
export function tmdbImageFor(src: string, width: number): string {
  const [size, file] = src.slice(TMDB_IMAGES.length).split('/');
  const largest = Number(size.slice(1));
  return `${TMDB_IMAGES}w${WIDTHS.find((entry) => entry >= width && entry <= largest) ?? largest}/${file}`;
}
