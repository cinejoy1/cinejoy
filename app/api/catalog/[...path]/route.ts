import type { NextRequest } from 'next/server';
import { CATALOG_RULES } from '@/lib/server/catalog-rules';
import { tmdb, TmdbError, today, type TmdbParams } from '@/lib/server/tmdb';

// Fewer votes than this and a perfect 10 usually means one person voted.
const MIN_VOTES = { movie: 300, tv: 200 };

function failure(status: number, message: string) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join('/');
  const rule = CATALOG_RULES.find((entry) => entry.pattern.test(path));
  if (!rule) return failure(404, 'Unknown resource.');

  const query: TmdbParams = { language: 'en-US' };
  for (const [name, value] of request.nextUrl.searchParams) {
    if (!Object.hasOwn(rule.params, name) || !rule.params[name](value)) return failure(400, `Invalid parameter: ${name.slice(0, 40)}`);
    query[name] = value;
  }
  for (const name of rule.required || []) {
    if (!query[name]) return failure(400, `Missing parameter: ${name}`);
  }

  if (path.startsWith('discover/') || path.startsWith('search/')) query.include_adult = false;
  if (path.startsWith('discover/')) {
    const type = path === 'discover/tv' ? 'tv' : 'movie';
    const dateField = type === 'tv' ? 'first_air_date' : 'primary_release_date';
    const sort = String(query.sort_by || '');
    // "Top rated" needs a minimum number of votes; date sorts skip unreleased titles.
    if (sort.startsWith('vote_average')) query['vote_count.gte'] = MIN_VOTES[type];
    if (sort.startsWith(dateField)) {
      query[`${dateField}.lte`] = today();
      query['vote_count.gte'] = 5;
    }
  }

  try {
    const data = await tmdb<unknown>(path, query, rule.ttl);
    return Response.json(data, {
      headers: {
        // Browsers keep it briefly; the CDN keeps it longer and refreshes in the background.
        'Cache-Control': 'public, max-age=300',
        'CDN-Cache-Control': `public, s-maxage=${rule.ttl}, stale-while-revalidate=${rule.ttl * 4}`,
      },
    });
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) return failure(404, 'Not found.');
    if (error instanceof TmdbError && error.status === 429) return failure(429, 'Too many requests.');
    console.error(error instanceof Error ? error.message : 'Catalog request failed');
    return failure(502, 'Movie data is temporarily unavailable.');
  }
}
