import type { NextRequest } from 'next/server';
import { catalogQuery } from '@/lib/catalog-api';
import { CATALOG_RULES } from '@/lib/server/catalog-rules';
import { fetchCatalog } from '@/lib/server/catalog';
import { TmdbError, ttlFor } from '@/lib/server/tmdb';

export const maxDuration = 20;

// A wrong address stays wrong, so the CDN may answer it. Temporary failures are never stored.
function failure(status: number, message: string) {
  const headers: Record<string, string> = status === 400 || status === 404
    ? { 'Cache-Control': 'public, max-age=300', 'CDN-Cache-Control': 'public, s-maxage=86400' }
    : { 'Cache-Control': 'no-store' };
  return Response.json({ error: message }, { status, headers });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join('/');
  const rule = CATALOG_RULES.find((entry) => entry.pattern.test(path));
  if (!rule) return failure(404, 'Unknown resource.');

  const query: Record<string, string> = {};
  for (const [name, value] of request.nextUrl.searchParams) {
    if (!Object.hasOwn(rule.params, name) || !rule.params[name](value)) return failure(400, `Invalid parameter: ${name.slice(0, 40)}`);
    query[name] = value;
  }
  for (const name of rule.required || []) {
    if (!query[name]) return failure(400, `Missing parameter: ${name}`);
  }
  // Compared as parsed text, so a different encoding of the same text cannot cause a loop.
  const canonical = catalogQuery(query);
  if (request.nextUrl.searchParams.toString() !== canonical) {
    return new Response(null, {
      status: 308,
      headers: {
        Location: `/api/catalog/${path}${canonical && `?${canonical}`}`,
        'Cache-Control': 'public, max-age=300', 'CDN-Cache-Control': 'public, s-maxage=86400',
      },
    });
  }

  try {
    const data = await fetchCatalog(path, query);
    const ttl = ttlFor(path);
    return Response.json(data, {
      headers: {
        // Browsers keep it briefly; the CDN keeps it longer and refreshes in the background.
        'Cache-Control': 'public, max-age=300',
        'CDN-Cache-Control': `public, s-maxage=${ttl}, stale-while-revalidate=${ttl}`,
      },
    });
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) return failure(404, 'Not found.');
    if (error instanceof TmdbError && error.status === 429) return failure(429, 'Too many requests.');
    console.error(error instanceof Error ? error.message : 'Catalog request failed');
    return failure(502, 'Movie data is temporarily unavailable.');
  }
}
