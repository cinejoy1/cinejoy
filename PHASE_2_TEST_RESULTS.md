# Cinejoy Phase 2: Test Results

December 25, 2026. All tests ran on a local production build, in headless Chrome, with ads and analytics blocked. Nothing was tested on the live site, because nothing was deployed.

## Summary

All checks pass except one list entry, which was left alone for you to decide. Real contact email, the live Vercel setup and Cloudflare could not be tested.

## Code checks

| Check | Phase 1 | Now |
|---|---|---|
| Type check | Pass | Pass |
| Lint | 28 errors, 10 warnings | 0 errors, 34 warnings |
| Production build | Pass | Pass |
| Package audit, everything | 6 critical, 88 high, 91 moderate, 9 low | 2 moderate |
| Package audit, live packages only | 5 critical, 33 high, 54 moderate, 7 low | None known |
| List check (`pnpm check:lists`) | 88 mismatched entries | 7 of 8 lists pass; 1 entry open |

- The lint rules changed with the Next.js 15 setup, so the lint numbers are not directly comparable. All 34 warnings are about loose types (`any`).
- The open list entry is Stephen Colbert in the Nick Reiner list. TMDB does not credit Nick Reiner there.

## Pages: 18 pages, desktop (1366×768) and mobile (390×844)

| Measure | Result |
|---|---|
| Pages that loaded | 36 of 36 |
| JavaScript errors | 0 |
| Failed requests | 0 |
| Broken pictures | 0 |
| Sideways scrolling | 0 pages |
| Requests from the browser to TMDB | 0 (homepage before: 32–35 per visit) |

## Speed compared with Phase 1

Same computer and method, one page at a time, two or three runs each. These are local figures for comparing before and after. They are **not** Lighthouse scores or real visitor speeds.

| Page | Before: page visible after | Now: largest element visible after | Layout shift before | Layout shift now |
|---|---|---|---|---|
| Home | 2.0–3.5 s | 0.6–1.4 s | 0.94 desktop; 0.02–0.97 mobile | 0 |
| Movies | 2.0–2.3 s | 0.7–1.7 s | 0 | 0 |
| Movie detail | 2.4–3.1 s | 0.5–0.8 s | 0.38 desktop; 0.30 mobile | 0 |
| List detail | 2.2–3.9 s | 0.4–0.9 s | 0 | 0 |

"Before" is when the loading screen went away. That screen no longer exists, so "now" uses the closest measure, the browser's Largest Contentful Paint. The two are similar but not identical.

JavaScript for a first visit: homepage 180 KB to 172 KB; list page 187 KB to 118 KB.

## Features

| Test | Result |
|---|---|
| Genre page, year 2010 | Only 2010 titles |
| Science Fiction, Japanese | 5,416 results; more load on scrolling |
| Movies: Top Rated + 2019, then next page | Well-known titles first (Parasite); page 2 loads |
| TV: Top Rated | Correct |
| Search "leonardo dicaprio" | Finds the person and opens the right page |
| Search "AC/DC", "100%", nonsense text, `/search?q=dune` | All handled |
| `/finder` | Opens `/search` |
| Euphoria and The Handmaid's Tale from the Sydney Sweeney list | Open the right TV shows |
| Inception: 12 theme and 18 people links | All 30 return 200 |
| TV episodes | Load; "Watch Now" links unchanged |
| Picker | All five answers sent, including the last; a double click sends one request; skip and add work |
| Watchlist | Movies and TV shows are saved, and open from the library |
| Damaged or old browser data (5 variants) | No crash; old entries still open |
| Mobile menu and trailer window | Close with Escape |
| Copy and footer links | Work; every footer link returns 200 |

## Contact form

Tested with a stand-in for the email service. **No real email was sent.**

| Situation | Result |
|---|---|
| Empty form | Three clear messages; focus moves to the first field |
| Service refuses the message, or does not answer | "We could not confirm that your message was sent"; the text is kept |
| Service accepts the message | "Your message was sent" |
| Not configured | Form is off and says so; the API returns 503 |
| Hidden field filled, sent too fast, other website, broken data, too large | All refused |
| Sixth message within 10 minutes | Refused (429) |
| Every reply | Marked `no-store` |

## TMDB protection and failures

| Test | Result |
|---|---|
| Key in browser files, built server files or source code | Not found; only in the private `.env.local` |
| Unknown request types, extra parameters, `api_key` parameter, page 9999 | Refused (400 or 404) |
| Same page and same search opened three times | No new TMDB requests |
| TMDB down, page already stored | Page still works |
| TMDB down, page not stored | Clear message with "Try again", status 500, not stored |
| TMDB limits requests (429) | Tried again, then an error that is not stored |
| TMDB back | The same pages work immediately |
| Catalog API fails in the browser | Message with "Try again"; retry works |
| Unknown movie, list, article or address | Status 404 |

## Page identity

- 22 sampled indexable or private pages name themselves as canonical and have their own title.
- Search, library, contact and legal pages stay out of search engines, as intended.
- Sitemap: 515 addresses. It includes `/movies` and `/tv`, and leaves out `/library`.

## Problems found while testing, now fixed

- Pages not stored yet showed a bare "Internal Server Error" during a TMDB outage.
- The library hid saved titles without a poster.
- Double-clicking the last picker answer sent two requests.
- "No movies" appeared next to loading errors.
- The logo was sent at 236 KB for a space 160 pixels wide. It is now about 21 KB.

## Not tested

- Real email delivery, Vercel deployment, Cloudflare caching, analytics and ads.
- Safari, Firefox, screen readers and real phones.
- Refreshing a stored page while TMDB is down after its time limit has passed. Next.js documents that it keeps the last good copy; this was not reproduced.
- Local only: the first resized picture after starting the server can take over 30 seconds on this computer. Vercel resizes pictures with its own service, so check this on the first preview deployment.
