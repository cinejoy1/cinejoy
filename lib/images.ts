/** Address of a TMDB picture. "size" is one of TMDB's fixed widths. */
export function tmdbImage(path: string, size: 'w92' | 'w185' | 'w342' | 'w500' | 'w780' | 'w1280'): string {
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
