import { contentIndex } from '@/lib/content';

// Titles and tags of our own lists and articles, loaded when the search box opens.
export const dynamic = 'force-static';

export function GET() {
  return Response.json(contentIndex, { headers: { 'Cache-Control': 'public, max-age=3600', 'CDN-Cache-Control': 'public, s-maxage=86400' } });
}
