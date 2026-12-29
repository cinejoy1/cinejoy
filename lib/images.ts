export const TMDB_IMAGES = 'https://image.tmdb.org/t/p/';

type Size = 'w92' | 'w185' | 'w342' | 'w500' | 'w780' | 'w1280';

/** Address of a TMDB picture. "size" is one of TMDB's fixed widths. */
export function tmdbImage(path: string, size: Size): string {
  return `${TMDB_IMAGES}${size}${path}`;
}

// The smaller size that a normal screen needs where a sharp screen needs the larger one.
// The other sizes are used alone: a second one would only make the page heavier.
const SMALLER: Partial<Record<string, Size>> = { w342: 'w185', w500: 'w342' };

/** The sizes the browser may choose from, or undefined when there is only one. */
export function tmdbSrcSet(src: string): string | undefined {
  if (!src.startsWith(TMDB_IMAGES)) return undefined;
  const [size, file] = src.slice(TMDB_IMAGES.length).split('/');
  const smaller = SMALLER[size];
  return smaller && `${TMDB_IMAGES}${smaller}/${file} ${smaller.slice(1)}w, ${src} ${size.slice(1)}w`;
}
