# Cinejoy: Current State

Updated December 25, 2026, after the Phase 4 audit. **The live site still runs the old version (commit `acbafd1`).** The tables below describe the local version. What changed is in `PHASE_3_IMPLEMENTATION_REPORT.md`; tests are in `PHASE_3_TEST_RESULTS.md`. The Phase 1 findings are in `WEBSITE_FULL_AUDIT.md`, and deployment steps in `PHASE_2_5_DEPLOYMENT_READINESS_REPORT.md`.

**Phase 4:** only the audit is done; no Phase 4 change has been made. See `PHASE_4_SEO_AUDIT.md`, `PHASE_4_PERFORMANCE_AUDIT.md`, `PHASE_4_ACCESSIBILITY_AUDIT.md` and `PHASE_4_IMPLEMENTATION_PLAN.md`.

**Status:** Phases 2 and 2.5 are committed on `phase-2-preview` (`15e20ba`) but not pushed, because this computer's GitHub account has no write access. Phase 3 is not committed. Nothing is deployed.

## At a glance

| Item | Current state |
|---|---|
| Brand | Cinejoy, with a dark design and lime accent. The owner's logo, app icons and sharing picture were installed on December 26, 2026 |
| Live site | https://cinejoy.media, hosted on Vercel behind Cloudflare. The code uses this address since December 26, 2026; it goes live with the next deployment |
| Other domains | `flixtor.plus` still shows the old site and does not redirect yet. The player stays on `play.flixtor.plus` by the owner's decision of December 26, 2026. `cinejoy.pk` shows an existing streaming site named Cinejoy; its owner is not confirmed |
| Framework | Next.js 15.5.31, React 19.2.6, TypeScript 5.9.3, Tailwind CSS 4.3.5 |
| Package manager | pnpm 11.23.0, fixed in `package.json`; Node.js 24 |
| Movie and TV data | TMDB API, called only from the server through `lib/server/tmdb.ts`, which also sets how long answers are kept |
| Caching | Pages are stored for 1 to 14 days; TMDB pictures load straight from TMDB. Cloudflare rules and the step after each deployment: `PHASE_2_CLOUDFLARE_CACHING_PLAN.md` |
| Lists | 8 files in `content/lists/`, rewritten for Cinejoy on December 25, 2026 |
| Articles | 8 files in `content/articles/`, rewritten for Cinejoy on December 25, 2026; signed "Cinejoy" |
| Design | Tokens in `app/globals.css`, components in `components/`; see `PHASE_3_DESIGN_SYSTEM.md` |
| Database, CMS, accounts | None |
| Watchlist, favorites, history | Saved in the visitor's browser only |
| Advertising | Adsterra 300 × 250 banners, one native banner per page, a Social Bar and a popunder (direct link, at most once every 2 minutes). All settings and on/off switches: `lib/ads.ts`. Code: `components/ads/`. The older `components/AdsterraPopunder.tsx` is no longer used |
| Analytics | Google Tag Manager with GA4. The code prepares one page view per page; whether your GA4 account receives them is not verified |
| Automated tests and CI | Commands for types, lint, content and lists; no CI or stored browser tests |
| Sitemap | 514 addresses; it changes daily with popular titles |

## Health checks

| Check | Result |
|---|---|
| Type check and production build | Pass; needs `TMDB_API_KEY` |
| Lint | 0 errors, 17 warnings, all in two unused files |
| Content check | Pass |
| List check | One unconfirmed entry in the Nick Reiner list |
| Browser tests | 29 interaction tests pass in Chrome. **Known fault:** many movie and TV pages are too wide on phones (A-1) |
| Package audit | Phase 4: none known in live packages, 2 moderate in linting tools |
| Accessibility tools | axe finds 2 faults, both on title pages; Lighthouse accessibility 100 |

## Search engines

| | Live site (old version) | Local version |
|---|---|---|
| Text in the HTML without scripts | Missing on the movie and list pages checked; TV and person pages lack their main heading | Present, except in the Movie Picker |
| Canonical address | Wrong on `/movies`, `/tv`, lists and genres | Correct on all 514 sitemap pages |
| Unknown addresses | Answer 200 | Answer 404 |
| Structured data for movies, TV shows and people | Not checked in Phase 4 | Missing |
| Pages indexed by Google | Unknown: needs Search Console | Not deployed |

## Feature status

| Feature | Status | Notes |
|---|---|---|
| Header, footer, phone menu | Works | |
| Homepage | Works | Rows: top 10 movies this week, trending movies, popular movies, top 10 TV shows this week, popular TV shows, new TV shows |
| Movies, TV, Discover, genre and theme pages | Works | Filters are kept in the address |
| Movie, TV and person pages | Works, with a fault on phones (A-1) | "Watch Now" keeps the existing player (owner, December 26, 2026) |
| Collections and "Movies Like" | Works | The Nick Reiner list is marked "under review" |
| Search | Works | Titles, people, collections and articles |
| Movie Picker (`/match`) | Works | Movies or TV, with reasons |
| Watchlist, favorites, history | Works | |
| Blog and articles | Works | New titles and texts; pictures and addresses kept |
| Contact form | Off | Finished, but needs a destination and email service |
| Legal pages | Complete | Not reviewed by a legal adviser |
| Adding content | One file per list or article | Guide: `PHASE_3_CONTENT_MAINTENANCE_GUIDE.md` |
| Where to Watch | Hidden | Waits for a decision and real data |

## Speed

Local figures for comparison only, not real visitor speeds. The method of each phase differs slightly.

| Page | Phase 1 | Phase 2 | Phase 3 | Layout shift now |
|---|---|---|---|---|
| Home | 2.0–3.5 s | 0.6–1.4 s | 0.3–0.4 s | 0 |
| Movies | 2.0–2.3 s | 0.7–1.7 s | 0.2–1.2 s | 0 |
| Movie detail | 2.4–3.1 s | 0.5–0.8 s | 0.4–0.9 s | 0 |
| List detail | 2.2–3.9 s | 0.4–0.9 s | 0.5–0.9 s | 0 |

The first homepage load after a new build took 7.9 s, while the server prepared the main picture.

**Lighthouse, Phase 4, local and without ads:** computer 99 to 100; phone 54 to 90, with large differences between runs. Details are in `PHASE_4_PERFORMANCE_AUDIT.md`.

## Not known

- Whether the streams linked from "Watch Now" are licensed.
- Who owns `cinejoy.pk`.
- What GA4 and Search Console report.
- Speed with live ads.
- Real visitor speed, and behaviour in Safari, Firefox, on real phones and with screen readers.
- The Vercel plan, its project settings, and the pnpm version it uses.
- Which Cloudflare rules and SSL mode are set in the account.
