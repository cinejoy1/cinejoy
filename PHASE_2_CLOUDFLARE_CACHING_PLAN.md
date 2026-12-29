# Cinejoy: Vercel and Cloudflare caching

Updated December 29, 2026. It replaces the earlier plan, in which Cloudflare did not store pages.

## How it works

| Layer | What it stores | How long |
|---|---|---|
| Next.js data cache | Answers from TMDB, one entry per equal request | Set by `ttlFor()` in `lib/server/tmdb.ts`; never longer than 180 days |
| Vercel | Finished pages | `revalidate` in each page |
| Cloudflare | Pages and public API answers, once the rules below exist | Header `Cloudflare-CDN-Cache-Control` or `CDN-Cache-Control` |
| Browser | Files, not pages | Pages are always checked again |

TMDB pictures go straight from TMDB to the browser (`components/ui/TmdbImage.tsx`).

## Cache Rules for `cinejoy.media`

Caching > Cache Rules, in this order. When several rules match, the last one wins, so the bypass rule comes last.

### 1. Store pages and public API answers

- Expression: `(http.host eq "cinejoy.media" and http.request.method in {"GET" "HEAD"} and not starts_with(http.request.uri.path, "/_next/"))`
- Cache eligibility: Eligible for cache
- Edge TTL: Use cache-control header if present, bypass cache if not
- Status code TTL: 404 = 1 day; 500 to 599 = No store
- Browser TTL: Respect origin TTL
- Cache key: leave the query string in. Next.js uses the same address for a page and for its data, and only `_rsc` tells them apart. "Sort query string" may be on.

### 2. Never store these

- Expression: `(http.host eq "cinejoy.media" and (not http.request.method in {"GET" "HEAD"} or starts_with(http.request.uri.path, "/api/contact") or (len(http.request.headers["rsc"]) > 0 and not http.request.uri.query contains "_rsc=")))`
- Cache eligibility: Bypass cache

The last part stops page data from being stored as if it were the page.

`/_next/static/` needs no rule: Cloudflare stores these files by their extension and follows their one-year header.

## After every deployment

Caching > Configuration > Purge Everything. Stored pages point to the files of the previous version.

## Do not

- Remove `_rsc` from the cache key, or choose "Ignore query string".
- Remove the `RSC` and `Next-Router-*` request headers or the `Vary` header.
- Use "Ignore cache-control header": it would also store errors and answers marked `no-store`.
