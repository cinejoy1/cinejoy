# FlixTor: Current State

Updated December 25, 2026, after the Phase 2.5 readiness review. **The live site still runs the old version (commit `acbafd1`).** The table below describes the local, uncommitted version. The Phase 1 findings are in `WEBSITE_FULL_AUDIT.md`; what changed is in `PHASE_2_IMPLEMENTATION_REPORT.md`. Deployment steps are in `PHASE_2_5_DEPLOYMENT_READINESS_REPORT.md`.

**Status:** ready for a Preview deployment. Not committed, pushed or deployed.

## At a glance

| Item | Current state |
|---|---|
| Live site | https://flixtor.plus, hosted on Vercel; Cloudflare handles DNS only |
| Framework | Next.js 15.5.31, React 19.2.6, TypeScript 5.9.3, Tailwind CSS 4.3.5 |
| Package manager | pnpm 11.23.0, now fixed in `package.json`; Node.js 24 |
| Movie and TV data | TMDB API, called only from the server |
| Lists | 8 lists in `lib/lists.ts`, checked with `pnpm check:lists` |
| Articles | 8 articles in `lib/articles.ts` |
| Database, CMS, accounts | None |
| Watchlist, favorites, history | Saved in the visitor's browser only |
| Advertising | Adsterra banners and a popunder, unchanged |
| Analytics | Google Tag Manager; GA4 data collection not verified |
| Automated tests and CI | Type check, lint and list check commands; no CI or stored browser tests |
| Sitemap | About 510 addresses; it changes daily with popular titles |

## Health checks

| Check | Result |
|---|---|
| Type check | Pass |
| Production build | Pass, also from a clean copy; needs `TMDB_API_KEY` |
| Lint | 0 errors, 34 warnings |
| Package audit | None known in live packages; 2 moderate in linting tools |
| Browser check, 18 pages, desktop and mobile | All loaded without errors |
| Identity check of all sitemap pages | Pass |

## Feature status

| Feature | Status | Notes |
|---|---|---|
| Header and footer | Works | Header shows icons only from about 1024 to 1280 px |
| Homepage | Works | No links to lists, blog or picker in the page body yet |
| Movie and TV browsing, genre and theme pages | Works | Filters are not in the address |
| Movie, TV and person pages | Works | "Watch Now" links wait for a decision; several address types exist for one person |
| Lists | Works | One unconfirmed entry in the Nick Reiner list |
| Search | Works | Titles and people; not lists |
| Movie picker (`/match`) | Works | No back button or TV option |
| Watchlist, favorites, history | Works | |
| Blog and articles | Works | Some content is out of date; no categories |
| Contact form | Off | Finished, but needs a destination and email service |
| Legal pages | Rewritten | Describe the real scripts; not reviewed by a legal adviser |
| Adding content | Developer only | Requires editing large code files |
| Error pages and 404s | Works | |

## Speed

Local figures for comparison only, not real visitor speeds. Method and details are in `PHASE_2_TEST_RESULTS.md`.

| Page | Phase 1 | Now | Layout shift now |
|---|---|---|---|
| Home | 2.0–3.5 s | 0.6–1.4 s | 0 |
| Movies | 2.0–2.3 s | 0.7–1.7 s | 0 |
| Movie detail | 2.4–3.1 s | 0.5–0.8 s | 0 |
| List detail | 2.2–3.9 s | 0.4–0.9 s | 0 |

## Planned brand (not applied)

Cinejoy, on `cinejoy.media`, with `cinejoy.pk` as the second domain. The site still uses the FlixTor name and design until Phase 3.

## Not known

- Whether the streams linked from "Watch Now" are licensed.
- Whether GA4 is receiving data, and what Search Console reports.
- Real visitor speed, and behaviour in Safari, Firefox and screen readers.
- The Vercel plan, its project settings, and the pnpm version it uses.
- Which Cloudflare rules and SSL mode are set in the account.
