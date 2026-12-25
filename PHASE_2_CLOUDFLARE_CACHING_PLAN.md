# FlixTor: Vercel + Cloudflare caching plan

Written December 25, 2026, and reviewed the same day in Phase 2.5. **Nothing in this plan has been applied to Cloudflare, Vercel or DNS.** Only the response headers in the application code were changed, and those take effect after your next deployment.

## Summary

- Vercel stays the host. Cloudflare can sit in front of it for caching and protection.
- Today Cloudflare only answers DNS questions for the main site. It caches nothing for it.
- Recommended order: deploy Phase 2, check it on Vercel, then turn on the Cloudflare proxy as a separate step.
- Cloudflare should cache pictures and versioned files. Pages should stay with Vercel's own cache.
- Vercel [does not recommend a proxy in front of its hosting](https://vercel.com/kb/guide/manage-vercel-dns-records), because it adds a network step and hides visitor traffic from Vercel's security tools. It works if set up as below, but the gain is mainly lower Vercel bandwidth, not necessarily faster pages.

## Current setup (checked from outside, no accounts opened)

| Item | Finding |
|---|---|
| Nameservers | Cloudflare (`andy` and `athena.ns.cloudflare.com`) |
| `flixtor.plus`, `www.flixtor.plus` | DNS only: visitors go straight to Vercel. Vercel forwards `www` to `flixtor.plus` |
| `play.flixtor.plus` | Already behind the Cloudflare proxy; a separate service |
| Mail (MX) records | None. `contact@flixtor.plus` cannot be expected to receive mail |
| Cloudflare cache rules, SSL mode, WAF | Not visible without your account. Check them before the rollout |

## Who caches what

| Content | Application setting | Vercel | Cloudflare (after rollout) | Browser |
|---|---|---|---|---|
| Versioned files, `/_next/static/*` | Set by Next.js | 1 year | 1 year | 1 year |
| Site pictures, `/img/*` | `max-age=86400, stale-while-revalidate=604800` | Until next deployment | 1 day | 1 day |
| Resized posters and backdrops, `/_next/image` | `minimumCacheTTL` of 31 days | 31 days | Bypass at first (see below) | Set by Next.js |
| Pictures loaded directly from `image.tmdb.org` | Not ours | No | No | Set by TMDB |
| Movie and TV pages | Rebuilt at most every 6 hours | Yes | No | Checks each time |
| Homepage | Rebuilt at most every hour | Yes | No | Checks each time |
| People, themes, articles, lists, sitemap | Rebuilt every 1 to 24 hours at most | Yes | No | Checks each time |
| Catalog API, `/api/catalog/*` (public data) | `CDN-Cache-Control`, 30 minutes to 6 hours by type of data | Yes | No at first | 5 minutes |
| Search pages | Results come from the catalog API | No | No | No |
| Contact form, `/api/contact` | `no-store` | Never | Never | Never |
| Watchlist, favorites, history | Kept in the visitor's browser | Never sent | Never sent | Local storage |

Errors: the catalog API marks every error `no-store`. If TMDB fails while a stored page is being refreshed, the last good copy stays online.

## Why Cloudflare should not cache pages

- Next.js uses the same address for a full page and for the smaller data version used when a visitor clicks a link. It tells them apart by request headers. Cloudflare [ignores those by default](https://developers.cloudflare.com/cache/how-to/cache-rules/settings/), so a visitor could receive raw data instead of a page.
- Two caches with different clocks make old movie information last longer than intended.
- A Vercel deployment clears Vercel's cache but not Cloudflare's. Visitors could get old pages that point to files that no longer exist.
- Vercel already serves these pages from a cache.

Cloudflare added a [`Vary` setting to its cache rules in July 2026](https://developers.cloudflare.com/changelog/post/2026-07-02-vary-for-cache-rules/) that addresses the first point. The other points still apply.

## Possible conflicts with Vercel caching

| Conflict | Effect | How to avoid it |
|---|---|---|
| Cloudflare's Browser Cache TTL is [4 hours by default and raises shorter times](https://developers.cloudflare.com/cache/how-to/edge-browser-cache-ttl/set-browser-ttl/) | Browsers could keep catalog data longer than the 5 minutes the application asks for | Set it to **Respect Existing Headers** |
| Two copies of the same file | A replaced picture stays old in Cloudflare after a Vercel deployment | Purge the changed `/img/` address, or use a new file name |
| A fixed Edge TTL or "Cache Everything" | Old pages, and errors stored as good pages | Use only the rules below |
| HTTPS set to "Flexible" | Endless redirects between Cloudflare and Vercel | Full (strict) |
| `www` redirect set in both places | Redirect loops | Leave it in Vercel only |

## Rollout steps (each needs your approval)

### Before changing anything

1. Deploy Phase 2 and confirm that the site works on Vercel.
2. Export the DNS zone from Cloudflare as a backup.
3. Note the current SSL mode and any existing rules. They apply to the whole zone, including `play.flixtor.plus`.
4. Change the contact form's visitor address (see "Code change needed first").

### SSL

Set **SSL/TLS mode to Full (strict)**, [as Vercel advises](https://vercel.com/kb/guide/can-i-use-a-proxy-on-top-of-my-vercel-deployment). "Flexible" causes endless redirects. This setting covers the whole zone, so first confirm that the server behind `play.flixtor.plus` has a valid certificate, or limit the setting to the main site with a Configuration Rule.

### Cache rules, in this order

When several Cloudflare cache rules match, the last one wins. Keep the bypass rules at the bottom.

**Rule 1: versioned files**
- Expression: `(http.host in {"flixtor.plus" "www.flixtor.plus"} and starts_with(http.request.uri.path, "/_next/static/"))`
- Eligible for cache. Edge TTL: use the `cache-control` header if present, bypass cache if not. Browser TTL: respect origin.

**Rule 2: site pictures**
- Expression: `(http.host in {"flixtor.plus" "www.flixtor.plus"} and starts_with(http.request.uri.path, "/img/"))`
- Same settings as rule 1.

**Rule 3: bypass everything dynamic**
- Expression: `(http.host in {"flixtor.plus" "www.flixtor.plus"} and not starts_with(http.request.uri.path, "/_next/static/") and not starts_with(http.request.uri.path, "/img/"))`
- Bypass cache. This covers pages, `/api/contact`, `/api/catalog/*`, `/_next/image` and `/.well-known/*`.

Cloudflare's Free plan allows [10 cache rules](https://developers.cloudflare.com/cache/how-to/cache-rules/), so three fit.

Do not add a "Cache Everything" page rule, and do not set a fixed Edge TTL that ignores the origin's headers.

**Later, if Vercel usage calls for it:** allow `/api/catalog/*` for `GET` requests, with "use cache-control header if present, bypass if not". The API already sends the `CDN-Cache-Control` header that [Cloudflare reads first](https://developers.cloudflare.com/cache/concepts/cdn-cache-control/), and errors are `no-store`. Keep the full query string in the cache key. Leave `/_next/image` out unless its cache key separates picture formats by the `Accept` header.

### Settings that must not interfere

- [Leave `/.well-known/acme-challenge/*` and `/.well-known/vercel/*` alone](https://vercel.com/kb/guide/cloudflare-with-vercel): no cache, redirect, bot check or firewall rule. Vercel needs them to renew certificates.
- Turn off Rocket Loader. It changes the order in which scripts run and can break the site.
- Do not use a blanket bot challenge or "Under Attack" mode on `/api/*`. It would block the site's own requests.
- Turn off "Always Online" and "Cache by device type". They are not needed.

### Test before touching the main site

Cache rules [work only on proxied addresses](https://developers.cloudflare.com/cache/how-to/cache-rules/), so test on a separate one. This needs your approval too, because it adds a DNS record and a domain in Vercel.

1. In Vercel, add `cdn-test.flixtor.plus` to the project.
2. In Cloudflare, add the record that Vercel shows, as DNS only. Wait until Vercel reports the domain as valid.
3. Add `cdn-test.flixtor.plus` to the three rules above.
4. Switch only this record to Proxied and run the checks below on it. A few requests are enough:
   - `curl -sI https://cdn-test.flixtor.plus/img/og-image.png` twice: `cf-cache-status: HIT` the second time.
   - `curl -sI https://cdn-test.flixtor.plus/` twice: never `HIT`.
   - `curl -s -H "RSC: 1" https://cdn-test.flixtor.plus/`, then open the page in a browser: a normal page, not raw data.
5. Remove the test record and domain afterwards.

Search engines are pointed to the main address by the canonical link on every page.

### Turning on the proxy

1. Switch `www` to Proxied and test it.
2. Switch `flixtor.plus` to Proxied and test it.

### Checks after each switch

- `/_next/static/...` and `/img/og-image.png`: second request shows `cf-cache-status: HIT`.
- `/`, a movie page, `/search/dune` and `/api/catalog/...`: never `HIT`.
- `POST /api/contact`: never cached, and a real message arrives.
- Clicking between pages works, with no raw data on screen.
- Vercel shows the domain as valid, and the certificate renews.

### Rollback

Switch both records back to **DNS only**. Traffic goes straight to Vercel again, usually within minutes. Then purge the Cloudflare cache.

## Code change needed first

The contact form limits messages per visitor address, taken from Vercel's `x-real-ip` header. Behind Cloudflare, that header holds Cloudflare's address, so unrelated visitors would share one limit. Before the proxy is turned on, `app/api/contact/route.ts` must read `cf-connecting-ip` first. It is not changed now, because without the proxy anyone could fake that header.

## Security considerations

- The Vercel address of the project stays reachable, so Cloudflare rules can be avoided by going there directly. Do not rely on Cloudflare alone for protection.
- Add a Cloudflare rate limit for `/api/contact` and `/api/catalog/*`. The application's own contact limit is held in memory per server instance, so it slows abuse but is not strict. The catalog API has no limit per visitor.
- `Strict-Transport-Security` is sent by the application without `includeSubDomains`, so it does not affect `play.flixtor.plus`. Do not turn on a second version in Cloudflare.
- Purge Cloudflare after replacing a file in `/img/` under the same name.
- No sign-in exists today. If accounts are added, their pages and API must send `private, no-store`, and rule 3 must stay.

## The Cinejoy domains

The site is planned to move to `cinejoy.media` in a later phase. These rules name `flixtor.plus`, so they must be repeated for the new domain. Setting up the proxy once, on the new domain, avoids doing the work twice. The DNS of `cinejoy.media` and `cinejoy.pk` has not been checked.

## Decision needed

Whether to turn on the Cloudflare proxy for `flixtor.plus` and `www.flixtor.plus` after Phase 2 is live.
