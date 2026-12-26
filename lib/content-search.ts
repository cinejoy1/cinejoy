import type { ContentHit, ContentIndex } from './content';

/** Collections and articles that contain every word of the search. */
export function searchContent(index: ContentIndex, query: string): ContentHit[] {
  const words = query.toLowerCase().split(/\s+/).filter((word) => word.length > 1);
  if (!words.length) return [];
  return index.filter(({ text }) => words.every((word) => text.includes(word)));
}
