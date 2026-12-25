// Dates are formatted in UTC so the server and the browser produce the same text.
export function formatDate(
  value: string | null | undefined,
  month: 'short' | 'long' = 'short',
): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month,
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function yearOf(value: string | null | undefined): string {
  return value?.slice(0, 4) || '';
}

export function formatRuntime(minutes: number | null | undefined): string {
  if (!minutes) return '';
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

/** Shortens text at a word boundary. Adds an ellipsis only when text was removed. */
export function truncate(text: string | null | undefined, max: number): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–-]+$/, '')}…`;
}

/** YouTube key of the best trailer in a TMDB video list. */
export function pickTrailer(
  videos: { site: string; type: string; key: string; official?: boolean }[] | undefined,
): string | null {
  const youtube = (videos || []).filter((v) => v.site === 'YouTube');
  return (
    youtube.find((v) => v.type === 'Trailer' && v.official) ||
    youtube.find((v) => v.type === 'Trailer') ||
    youtube[0]
  )?.key ?? null;
}
