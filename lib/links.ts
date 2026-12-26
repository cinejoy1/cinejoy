// One place that builds links to titles and people.
import type { MediaType } from './tmdb-types';

export function slugText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** "Dune: Part Two", 693134 -> "dune-part-two-693134" */
export function slugify(title: string | null | undefined, id: number): string {
  const text = slugText(title || '');
  return text ? `${text}-${id}` : `${id}`;
}

/** Reads the TMDB id at the end of a slug, or null when there is none. */
export function idFromSlug(slug: string): number | null {
  const match = /(?:^|-)([1-9]\d{0,8})$/.exec(slug);
  return match ? Number(match[1]) : null;
}

interface TitleLike {
  id: number;
  title?: string | null;
  name?: string | null;
  media_type?: string;
  first_air_date?: string | null;
}

export function mediaTypeOf(item: TitleLike): MediaType {
  if (item.media_type === 'tv' || item.media_type === 'movie') return item.media_type;
  // TMDB uses `name` for TV shows and `title` for movies.
  return !item.title && (item.name || item.first_air_date) ? 'tv' : 'movie';
}

export function titleHref(item: TitleLike, type: MediaType = mediaTypeOf(item)): string {
  const slug = slugify(item.title || item.name, item.id);
  return type === 'tv' ? `/tv/${slug}` : `/${slug}`;
}

const JOB_ROUTES: Record<string, string> = {
  Director: 'director',
  Writer: 'writer',
  Screenplay: 'writer',
  Story: 'writer',
  Producer: 'producer',
  'Executive Producer': 'producer',
  'Original Music Composer': 'sound',
  Music: 'sound',
  'Sound Designer': 'sound',
  'Sound Editor': 'sound',
  'Director of Photography': 'camera',
  Cinematographer: 'camera',
  Editor: 'editor',
  Editing: 'editor',
};

/** Names with other punctuation or accents carry the id, because the text alone cannot be looked up. */
export function keywordHref(keyword: { id: number; name: string }): string {
  const simple = /^[a-z0-9 -]+$/i.test(keyword.name);
  return `/keyword/${simple ? slugText(keyword.name) : slugify(keyword.name, keyword.id)}`;
}

const DEPARTMENT_ROUTES: Record<string, string> = {
  Directing: 'director', Writing: 'writer', Production: 'producer', Sound: 'sound', Camera: 'camera', Editing: 'editor',
};

/**
 * The one address of a person: the section they are best known for. The job is
 * used only when TMDB does not say what that is.
 */
export function personHref(person: { id: number; name?: string; job?: string; known_for_department?: string }): string {
  const route = person.known_for_department
    ? DEPARTMENT_ROUTES[person.known_for_department] || 'actor'
    : (person.job && JOB_ROUTES[person.job]) || 'actor';
  return `/${route}/${slugify(person.name, person.id)}`;
}
