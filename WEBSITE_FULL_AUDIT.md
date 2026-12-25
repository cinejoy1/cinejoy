# FlixTor: Full Website Audit (Phase 1)

**Date:** 24 December 2026
**Commit audited:** `acbafd1` on `main`
**Live site checked:** https://flixtor.plus (public pages only)
**Scope:** analysis only. No source code, dependency, configuration, content or deployment setting was changed.

Related documents: `WEBSITE_CURRENT_STATE.md` (short factual snapshot) and `WEBSITE_REMAINING_WORK_PLAN.md` (tasks for Phases 2–4).

## 1. How to read this document

Each finding has one of these labels:

- **Confirmed:** reproduced in a browser, returned by a tool or the live site, or directly visible in the code named.
- **Suspected:** there is a good reason to believe it, but it needs the check described.
- **Not tested:** could not be examined, with the reason. These are collected in section 9.

**Severity:** Critical, High, Medium or Low. **User** and **SEO** show the impact on visitors and on search visibility. **Effort:** S (one or two files), M (several files), L (a redesign or new structure).

No secret values appear in this document.

## 2. Validation results

All builds and tests ran in a separate copy of the commit, so the project folder and its existing `.next` were not touched.

| Check | Command | Result |
|---|---|---|
| Type check | `tsc --noEmit --incremental false` | **Pass**, 53.8 s |
| Production build | `next build` | **Pass** (exit 0), 233.5 s in total, compile step 101 s, 17 static pages |
| Lint | ESLint 9.39.1 with the project config, run in groups | **Fail**: 28 errors and 10 warnings in 69 files |
| Dependency audit (production) | `pnpm audit --prod` | **Fail**: 5 critical, 33 high, 54 moderate, 7 low |
| Dependency audit (all) | `pnpm audit` | **Fail**: 6 critical, 88 high, 91 moderate, 9 low |
| Browser pages | 18 routes at 1366×768 and 390×844 in Chrome | All loaded; no horizontal overflow; errors listed below |
| Browser interactions | 14 scripted scenarios | Several faults reproduced; see section 5 |
| List and keyword data | Every ID looked up in TMDB | 88 of 220 list entries and 81 of 116 keyword IDs are wrong |
| Unit or end-to-end tests | None | The project has no tests and no CI |

Notes:

- The build skips linting (`eslint.ignoreDuringBuilds: true` in `next.config.ts`), so lint errors never stop a deployment.
- 27 of the 28 lint errors are `react-hooks/set-state-in-effect`; the other is `react-hooks/immutability` in `components/HeroTrailerStage.tsx:90`. Four configuration and generated files were not linted.
- The build log shows one symlink permission warning. It was caused by the linked `node_modules` in the audit copy, not by the project.
- `next start` warns that it does not support `output: "standalone"`. It still served the pages for this audit.

### Performance baseline

Local production build, headless Chrome, one page at a time, no network throttling, ads and analytics blocked. The computer was short of memory, so use these figures to compare before and after, not as real-user figures.

| Page | Loading overlay removed after | Layout shift (CLS), desktop | Layout shift (CLS), mobile |
|---|---|---|---|
| Home | 2.0–3.5 s | 0.94 (3 of 3 runs) | 0.97, 0.97, 0.02 |
| Movies | 2.0–2.3 s | 0 | 0 |
| Movie detail | 2.4–3.1 s | 0.38 | 0.30 |
| List detail | 2.2–3.9 s | 0 | 0 |

Google treats a CLS of 0.1 or less as good and above 0.25 as poor. Largest Contentful Paint measured 0.8–3.9 s, but it can count content hidden behind the overlay, so the overlay time is closer to what a visitor experiences.

- **JavaScript per route on the live site:** 202–278 KB compressed. List detail is the heaviest because it includes the full text of every list and article.
- **Build output, First Load JS:** 102 KB shared; home 180 KB; list detail 187 KB; search and keyword 165 KB.
- **Live server response time:** 0.22–0.86 s.

## 3. Technology

| Area | Finding |
|---|---|
| Framework | Next.js 15.5.18 (App Router), React 19.2.6, TypeScript 5.9.3 in strict mode |
| Styling | Tailwind CSS 4.1.11, `motion` for animation, `lucide-react` icons |
| Package manager | pnpm |
| Rendering | Mostly client-side. Movie, TV, person, list, genre and search pages load their data in the browser |
| Data | TMDB API. Watchlist, favourites and history use the browser's `localStorage` |
| Lists and articles | TypeScript arrays in `lib/lists.ts` (8 lists) and `lib/articles.ts` (8 articles). No database, CMS or accounts |
| Hosting | The live site is served by Vercel. The repo also has a full Cloudflare setup (`wrangler.jsonc`, OpenNext, several scripts) |
| Advertising | Adsterra banners and a popunder |
| Analytics | Google Tag Manager container plus a GA4 configuration call |
| Environment variables | Code reads `NEXT_PUBLIC_GOOGLE_VERIFICATION` and `DISABLE_HMR`. `.env.example` lists two others that nothing uses |

## 4. Route map

| Route | Purpose | State |
|---|---|---|
| `/` | Homepage | Works, but does not lead to lists, blog or picker (H-15); large layout shift (H-13) |
| `/movies`, `/tv` | Browse with filters | Works; wrong canonical (C-2), weak "Top Rated" (M-3), missing from the sitemap |
| `/[movieSlug]` | Movie detail | Works; client-only (H-1). As a root catch-all, it also receives every unknown URL |
| `/tv/[tvSlug]` | TV detail with seasons | Works; client-only (H-1) |
| `/list` | All lists | Works; hero image missing |
| `/list/[slug]` | One list | Partly works: wrong titles (C-3), wrong TV links (H-7), wrong canonical (C-2) |
| `/blog`, `/blog/[slug]` | Articles | The strongest section: server-rendered with structured data. Hydration error (H-16), no categories |
| `/genre/[slug]` | Genre browse | Partly works: some genres are empty (H-5), filters do nothing (H-6) |
| `/keyword/[slug]` | Theme browse | Partly works: most IDs are wrong (M-5) |
| `/search/[query]` | Results | Works for titles; no people results (M-4) |
| `/match` | Movie picker | Partly works (H-8) |
| `/library` | Watchlist, favourites, history | Works; can crash on damaged data (H-12) |
| `/actor`, `/director`, `/writer`, `/producer`, `/sound`, `/camera`, `/editor` + `/[slug]` | People | Works; seven near-identical routes for the same person (M-9) |
| `/about`, `/contact`, `/privacy`, `/terms`, `/cookies` | Information | Contact is broken (H-3); legal text is inaccurate (H-4) |
| `/robots.txt`, `/sitemap.xml` | Search engines | Works; the sitemap needs corrections (M-8) |

**Linked but missing:** `/finder` (footer and movie breadcrumb), `/search`, `/person/{id}`, `/feed.xml`, `/blog/feed.xml`, `site.webmanifest`, several icons and three images (`/img/lists-og-image.jpg`, `/img/og-image.jpg`, `/img/placeholder.jpg`).

**Missing for the product vision:** blog category pages, genre and list hubs, "Movies Like" pages beyond the three existing lists, and any screen for adding content.

## 5. Findings

### Critical

#### C-1. The installed Next.js version has known critical vulnerabilities
**Confirmed** · User: High · SEO: Low · Effort: S–M
- **Evidence:** `pnpm audit` reports critical remote-code-execution advisories for 15.5.18, in Windows-hosted servers and in Image Optimization. Fixes arrive across later 15.5.x releases, and some listed issues affect versions up to 15.5.28.
- **Suspected:** whether the live site can be exploited. Vercel handles image optimisation on its own platform, which may reduce exposure. This was not tested.
- **Recommendation:** upgrade to 15.5.29 or later on the 15.x line, then repeat the audit, build and browser checks. Align `eslint-config-next` (currently 16.0.8) with the framework version.

#### C-2. Important pages tell search engines to index a different page
**Confirmed** · User: Low · SEO: Critical · Effort: S
- **Evidence from the live site:**
  - `/movies`, `/tv` and `/search/...` use the homepage's title and canonical URL.
  - All 8 list pages use the title and canonical of `/list`.
  - Every genre page has the canonical `/genre/undefined`.
- **Cause:**
  - `app/layout.tsx:87` sets a canonical that every page without its own metadata inherits.
  - `app/list/[slug]/page.tsx:5` uses `next/head`, which has no effect in the App Router.
  - `app/genre/[slug]/layout.tsx:7` reads `genreId`, but the folder parameter is `slug`.
- **Recommendation:** remove the site-wide canonical and give each route its own `generateMetadata`.

#### C-3. Curated lists show the wrong films
**Confirmed** · User: Critical · SEO: High · Effort: M
- **Evidence:** 88 of 220 entries have a TMDB ID that does not match the written note, and 8 of those IDs do not exist. In the browser, the DiCaprio list shows a GoodFellas card with the text for *Inception*, and *Django Unchained* with the text for *The Revenant*.

| List | Mismatched entries |
|---|---|
| Nick Reiner | 1 of 2 |
| Sydney Sweeney | 12 of 14 (mostly the right films with the wrong notes) |
| Leonardo DiCaprio | 6 of 13 |
| Will Ferrell | 40 of 60 (6 IDs do not exist) |
| Brad Pitt | 25 of 68 (2 IDs do not exist) |
| Movies like Shutter Island | 4 of 22 |
| Movies like Dune | 0 of 21 |
| Movies like Weapons | 0 of 20 |

- **Also:** `app/list/[slug]/page.tsx` silently hides entries that fail to load but still counts them. Three titles give the wrong number of films ("21", "20" and "19" for lists of 22, 21 and 20). `lib/lists.ts` still contains `CHECK` comments about doubtful IDs (lines 261–266, 401, 575, 787–788, 974, 1264, 1281).
- **Recommendation:** correct every ID, have a person review the notes, and add an automatic check that compares each entry's expected title with TMDB.

#### C-4. The site presents itself as free streaming
**Confirmed** (wording and links) · User: High · SEO: Critical · Effort: M · **Owner decision required**
- **Evidence:**
  - "Watch Now" on movie and TV pages opens `play.flixtor.plus` (`app/[movieSlug]/page.tsx:546`). The code for that site is not in this repo.
  - Page titles say "Watch X", and keywords include "full movie" and "watch free online".
  - The homepage H1 is "Watch Free Movies & TV Shows Online on FlixTor". The footer promises "streaming movies ... in stunning Ultra HD quality".
  - The hero labels other studios' films "FlixTor Exclusive" (`components/Hero.tsx:170`).
- **Not tested:** where the streams come from and whether they are licensed. If they are not, the site risks copyright claims, removal from search results, loss of TMDB API access and loss of advertising or hosting accounts.
- **Recommendation:** decide this before any design or SEO work. The discovery product in the brief fits "Where to watch" links to legal services, using TMDB's watch-provider data with the attribution it requires.

### High

#### H-1. Main content pages are nearly empty before JavaScript runs
**Confirmed** · User: High · SEO: High · Effort: L
- **Evidence:** the live HTML has 10 characters of main text on movie and TV pages, 16 on person pages and 21 on list pages, with no H1. An article has 12,011. List text is stored in the project, yet it is still loaded in the browser.
- **Impact:** Google can run JavaScript, but later and less reliably. Many other crawlers and link previews cannot. Visitors wait longer.
- **Recommendation:** fetch data on the server and keep only the interactive parts (buttons, trailer, tabs) as client components.

#### H-2. Aggressive advertising, including a deceptive ad gate in the code
**Confirmed** · User: High · SEO: High · Effort: S · **Owner decision required**
- **Popunder:** `components/AdsterraPopunder.tsx` is active on every page. It loads a third-party script on any click after 10 seconds, then again every 60 seconds. Its comments say 30 seconds and 3 minutes.
- **Content locker:** `components/ContentLocker.tsx` is not used, but it contains a fake "Verify you are not a bot" gate that leads to paid offers. It also contains hardcoded affiliate credentials.
- **Recommendation:** delete the content locker and never enable it. Remove the popunder, or replace it with clearly labelled fixed-size banners. Rotate the affiliate key.

#### H-3. The contact form loses every message
**Confirmed** · User: High · SEO: Low · Effort: S–M
- **Evidence:** a submitted form sent no network request and showed no confirmation. `components/ContactPage.tsx:17` only writes the message to the browser console. Labels are not connected to their fields.
- **Recommendation:** connect it to an email or form service with validation, spam protection and visible success and error states. Until then, show an email address instead.

#### H-4. Legal pages contradict what the site does
**Confirmed** · User: High · SEO: Low · Effort: S, plus legal review
- **Evidence:**
  - `app/privacy/page.tsx:157` says the site is "completely clear of tracking pixels, analytical profiling arrays, or cross-site tracking scripts". The site loads Google Tag Manager and Adsterra.
  - The privacy, cookies and terms pages describe accounts, logins, credentials and reviews that do not exist.
- **Also:** there is no consent choice before analytics or ads load. Whether one is legally required depends on where visitors are, so ask a legal adviser.
- **Recommendation:** rewrite all four pages from the site's real behaviour and add consent handling where needed.

#### H-5. Some genre links open an empty page
**Confirmed** · User: High · SEO: High · Effort: S
- **Evidence:** `/genre/science-fiction` shows "Found 0 titles" and never makes a request. The page only knows `sci-fi`, while movie pages and the sitemap link to `science-fiction`. The TV genres Action & Adventure, Sci-Fi & Fantasy, Kids, Reality, News, Talk, Soap and War & Politics are also unknown to it.
- **Also:** TV results use movie genre numbers. Action (28) and Sci-Fi (878) return no TV shows.
- **Recommendation:** one shared genre table with movie and TV IDs, redirects for old spellings, and a real 404 for unknown genres.

#### H-6. Genre page filters do nothing
**Confirmed** · User: High · SEO: Low · Effort: S
- **Evidence:** after choosing 2010 and pressing Apply, the page requested the same unfiltered data and showed films from 2012 to 2027. `app/genre/[slug]/page.tsx:133-250` never sends the year or language.
- **Recommendation:** send filters to TMDB and store them in the URL.

#### H-7. TV shows in lists open the wrong title
**Confirmed** · User: High · SEO: Medium · Effort: S
- **Evidence:** in the Sydney Sweeney list, *Euphoria* opens a film called "Burial Boys". The links at `app/list/[slug]/page.tsx:565`, `595` and `656` omit `/tv/`. The TV button also says "Watch Movie".
- **Recommendation:** one shared function that builds title links by media type, used everywhere.

#### H-8. The movie picker ignores part of what users answer
**Confirmed** · User: High · SEO: Low · Effort: M
- **Evidence:** the final answer, "Slow-burn", was missing from the request sent to the server. `components/MovieMatchClient.tsx:242-251` starts the search before the last answer is saved.
- **Other faults visible in the code:**
  - The "Standard" pacing answer replaces the runtime chosen earlier.
  - "New Releases" stops at 2025.
  - Only the first 20 matches are fetched.
- **Missing:** a back button, a movie-or-TV choice, streaming service preferences and an explanation of why a film was suggested. After three skips, users are sent back to more questions.
- **Recommendation:** redesign it as a short questionnaire with clear results. The name "Match" does not explain the feature; "Pick a Movie" would.

#### H-9. Broken destinations in prominent places
**Confirmed** · User: High · SEO: Medium · Effort: S
- **Evidence:** `/finder` is linked from the footer on every page (`components/Footer.tsx:78`) and from each movie's breadcrumb (`app/[movieSlug]/page.tsx:503`), but does not exist. The 404 page offers "Search movies" and links to `/search`, which does not exist either. Some crew names can link to `/person/{id}` (line 434), also missing.
- **Recommendation:** point `/finder` at the picker, add a `/search` page and correct the crew links.

#### H-10. The TMDB key is public
**Confirmed** · User: Medium · SEO: Low · Effort: M
- **Evidence:** the key is hardcoded in `lib/tmdb.ts:1`, `components/Hero.tsx:77` and `app/genre/[slug]/page.tsx:142`. It is sent to every visitor and is in the git history. `app/actions.ts:47` can also write it to server logs.
- **Impact:** anyone can use the key. If TMDB limits or revokes it, most of the site stops working.
- **Recommendation:** move all TMDB calls to the server, read the key from an environment variable, then replace the key. Do it in that order to avoid an outage.

#### H-11. The ratings breakdown is invented
**Confirmed** · User: High · SEO: Medium · Effort: S
- **Evidence:** `RatingChart` (`app/[movieSlug]/page.tsx:226-255`) calculates star percentages from the average with a formula, then labels them "Based on N user ratings". The TV page does the same. TMDB does not supply a breakdown.
- **Recommendation:** remove it and show the real average and vote count, credited to TMDB.

#### H-12. Failures are shown incorrectly or crash the page
**Confirmed** · User: High · SEO: Medium · Effort: M

| Situation | What the visitor sees |
|---|---|
| TMDB unavailable, movie page | "Loading..." with no end |
| TMDB unavailable, TV page | A 404 page for a show that exists |
| TMDB unavailable, movies page | "No movies found. Try adjusting your filters" |
| Damaged watchlist data in the browser | The whole library page is replaced by "Application error" |

- **Cause:** there is no `error.tsx` or `loading.tsx` in the project, the movie page's request has no error handling, and `app/library/page.tsx:51` reads stored data without protection.
- **Recommendation:** add error and loading boundaries, retry buttons and safe storage reading.

#### H-13. The homepage moves sharply while loading
**Confirmed** · User: High · SEO: High · Effort: M
- **Evidence:** CLS of 0.94 on desktop in every run and 0.97 on mobile in two of three. The section below the hero moves about 2.3 seconds after loading starts. Movie pages score 0.30–0.38 when the top image area appears.
- **Suspected cause:** no space is reserved for the hero before its data arrives. Confirm by reserving a fixed height and measuring again.

#### H-14. A full-screen loading overlay hides every page
**Confirmed** · User: High · SEO: Medium · Effort: S
- **Evidence:** `components/Loading.tsx` covers the page and locks scrolling until fonts and all initial resources load. This took 2–4 seconds in the local baseline, and it also covers article text that has already arrived. The code allows up to 15 seconds.
- **Recommendation:** remove it and use placeholders only where data is still loading.

#### H-15. The homepage does not introduce the site's own content
**Confirmed** · User: High · SEO: High · Effort: M
- **Evidence:** the main area of the homepage contains no links to lists, the blog or the picker. The only H1 is about 7,200 pixels down a 9,000-pixel page. On a 1366×768 screen, a long title pushes the hero's buttons below the visible area.
- **Recommendation:** lead with a short statement of what the site does, then the picker, featured lists, trending titles and recent articles.

#### H-16. Every article causes a page-rebuild error in the browser
**Confirmed** · User: Medium · SEO: Low · Effort: S
- **Evidence:** React error #418 appeared on all four articles opened. The `[AD]` marker sits inside an open `<div>` in all 8 articles, so `components/ArticleContent.tsx:13` splits the HTML into two invalid halves. React discards the server version and builds the page again.
- **Recommendation:** place ads between complete sections, not inside HTML text.

#### H-17. There is no practical way to add content
**Confirmed** · User: Medium · SEO: High · Effort: M–L · **Owner decision required**
- **Evidence:** adding a list or article means editing a TypeScript file of more than 1,000 lines, looking up TMDB IDs by hand and writing raw HTML. Nothing checks the result, which explains C-3 and H-16.
- **Recommendation:** store each list and article in its own file with a checked format. The work plan compares this with a browser-based editor.

### Medium

| ID | Status | Finding and evidence | Recommendation | User / SEO | Effort |
|---|---|---|---|---|---|
| M-1 | Confirmed | The homepage filter and search panels cannot be opened: `Hero.tsx:43` receives `onOpenFilters` but never uses it. If they were opened, the first "Apply" would ignore the chosen values (`app/page.tsx:134-141`). | Remove them; link to `/movies` and `/search`. | Med / Low | S |
| M-2 | Confirmed | "Trending Today", "Popular" and "Top Rated" on the homepage are slices of one merged list, and trending titles appear twice. | Use a separate source for each row. | Med / Low | S |
| M-3 | Confirmed | "Top Rated" on `/movies` shows obscure titles rated 10.0 because no minimum vote count is set. "Newest First" includes unreleased films. | Require a minimum vote count; limit to released titles. | High / Low | S |
| M-4 | Confirmed | Searching "leonardo dicaprio" returns one documentary and no actor. The default tab is called "Random". In Movies and TV modes, filters are ignored while searching (code). | Search titles, people and lists together; rename the tab "All". | High / Low | M |
| M-5 | Confirmed | Of 116 keyword IDs, 72 do not exist and 9 point to another subject. Title-search results on the same page hide the problem. | Look up correct IDs; remove themes with no good match. | Med / Med | M |
| M-6 | Confirmed | Filters and page numbers on browse and blog pages are not in the URL, so they cannot be shared, crawled or restored with the Back button. | Store them in the URL with real links. | Med / High | M |
| M-7 | Confirmed | Many titles end "\| FlixTor \| FlixTor". `app/layout.tsx:189` has a placeholder Google verification code. The search markup points to the missing `/search`. Some descriptions are too long. | Correct the shared metadata. | Low / Med | S |
| M-8 | Confirmed | The sitemap (503 URLs) omits `/movies` and `/tv`, includes the noindex `/library`, contains broken genre URLs and gives every page the current time as its last change. | Build it from real, indexable pages and true dates. | Low / High | S |
| M-9 | Confirmed | One title or person has several indexable URLs. Any text ending in a valid ID works, link-building code differs between files, and a person can have seven role URLs. | One canonical URL each; redirect the rest. | Low / High | M |
| M-10 | Confirmed | Unknown URLs such as `/nonexistent-page` return HTTP 200 instead of 404. `/list/no-such-list` also returns 200 and can be indexed. | Validate on the server and return a real 404. | Low / High | M |
| M-11 | Confirmed | A 731 KB sharing image is preloaded on every page and not used there. Article images reach 5.5 MB, and none of the 37 load lazily. `public` totals 79 MB, including unused files. | Remove the preload; resize and optimise images. | High / Med | M |
| M-12 | Confirmed | The homepage makes 32–35 TMDB requests per visit. Credits and TV details are requested twice. Lists request every trailer before showing the page. | Fetch and cache on the server; load trailers on click. | High / Med | M |
| M-13 | Confirmed | People whose gender is not recorded in TMDB are labelled "Non-binary" (`components/PersonDetail.tsx:38`). | Remove the gender field. | Med / Low | S |
| M-14 | Confirmed | Between about 1024 and 1280 px, navigation shows icons with no text or accessible name. The mobile menu does not close with Escape, announce its state or stop the page scrolling. The homepage has 18–20 unnamed buttons and over 700 text elements below 11 px. | Always show labels; name every control; raise the minimum text size. | High / Low | M |
| M-15 | Confirmed | The live site sends no Content-Security-Policy, frame, content-type or referrer protection headers. The equivalent `<meta>` tags for framing and HSTS do not work. Ad iframes have no `sandbox`. | Set real headers; add CSP in report-only mode first. | Med / Low | M |
| M-16 | Confirmed (code) | Server actions in `app/actions.ts` accept unchecked input, their cache has no size limit, and `clearMovieCache` can be called by anyone. | Validate input; use the framework cache; delete unused actions. | Low / Low | S |
| M-17 | Confirmed (code) | The watchlist compares IDs without the media type, so a film and a show with the same ID conflict. TV shows saved from lists are treated as films. | Store ID and type; migrate existing data. | Med / Low | S |
| M-18 | Confirmed (code) | The reviews window shows 3 reviews and then jumps to page 2, so reviews 4–20 never appear. | Continue from the first page. | Low / Low | S |
| M-19 | Confirmed | Articles from June 2026 describe released films as upcoming. Two cover *The Odyssey*. There are no categories, and tags cannot be clicked. The Nick Reiner list discusses criminal charges. | Update, merge, add categories and review the sensitive list with care. | Med / High | M |
| M-20 | Suspected | GA4 may receive no data: only the Tag Manager script loads, so GA4 depends on that container's settings. | The owner should check Tag Manager preview and GA4 real-time reports. | Low / Med | S |
| M-21 | Suspected | Several packages seem unused, including the Gemini SDK, `react-player` and form resolvers. They may cause many of the transitive audit warnings. | Trace, then remove one group at a time. | Low / Low | S |
| M-22 | Confirmed | There are no tests or CI, and lint errors do not block deployment. | Add type, lint, build and content checks, plus a few browser tests. | Med / Low | M |

### Low

| ID | Status | Finding | Recommendation | Effort |
|---|---|---|---|---|
| L-1 | Confirmed | Unused code: 8 components, `lib/anilist.ts`, `lib/blogData.ts`, `lib/utils.ts` and `hooks/use-mobile.ts`. Stray files: `xx.txt`, `tsconfig.tsbuildinfo` and a second ESLint config. | Delete after a final reference check. | S |
| L-2 | Confirmed | Genre pages use an old red theme. "Cineby" remains in list and article text and in the Cloudflare config. The package is still named "ai-studio-applet". | One theme and one brand. | S |
| L-3 | Confirmed | About 30 copies of the link-building code, 215 uses of `any`, near-identical movie and TV browse pages, and seven copied person routes. | Share helpers and components. | M |
| L-4 | Confirmed | Vercel and Cloudflare configurations coexist. | Keep the one in use. | S |
| L-5 | Confirmed (code) | Synopses always end with "...", even when complete. | Shorten only when needed. | S |
| L-6 | Confirmed | `www` uses a temporary redirect (307) to the main domain. | Make it permanent in the hosting settings. | S |
| L-7 | Confirmed | The README is empty and `.env.example` is out of date. | Document setup and publishing. | S |

## 6. User experience summary

**Works well:** a consistent dark visual style on most pages, a clear header navigation on wide screens, no horizontal overflow at the tested sizes, readable article pages, and a useful movie detail layout with cast, trailer and keywords.

**Main problems:**

1. **The purpose is unclear.** The site describes itself as streaming, exclusive content and discovery at once (C-4).
2. **The most distinctive features are hidden.** Lists, picker and blog are only reachable from the header; the footer omits Movies, TV, Blog and Match (H-15).
3. **Calls to action mislead.** The hero's "Play Now" and "More Info" open the same detail page. "Watch Now" is the strongest button even on a discovery page.
4. **Dead ends are common.** The clearest examples are `/finder`, empty genres, wrong list links and the picker's early finish.
5. **Mobile pages fit the screen**, but text is often too small and the menu lacks basic accessibility.

## 7. SEO summary

**In place:** robots.txt, a sitemap, HTTPS, article metadata, Article and Breadcrumb structured data, and noindex on legal pages.

**Fix in this order:** canonicals and titles (C-2), streaming language (C-4), real 404 responses (M-10), genre URLs (H-5), sitemap (M-8), server rendering (H-1), then structured data for movies, TV shows, people and lists. Structured data must match visible content; the invented ratings (H-11) must not be used.

**Integrations found:** one Google Tag Manager container, a GA4 configuration call and a Search Console verification setting. The site-wide verification value is a placeholder. No private account was opened.

## 8. Main risks

1. **Legal and search removal** if the linked streams are not licensed (C-4).
2. **Security** while Next.js remains on 15.5.18 (C-1).
3. **Loss of trust** from wrong lists, invented ratings, popunders and inaccurate privacy statements (C-3, H-11, H-2, H-4).
4. **One point of failure:** a public TMDB key and no fallback when TMDB is unavailable (H-10, H-12).
5. **Regressions in later phases,** because no automated tests exist (M-22).

## 9. Not tested

| Area | Reason |
|---|---|
| Google Analytics, Tag Manager and Search Console accounts | Private accounts were out of scope |
| Real advertisements and the popunder's destination | Ads were blocked to avoid false impressions; behaviour was read from the code |
| Source and licensing of streams on `play.flixtor.plus` | Its code is not in this repo; only its public page was opened |
| Whether the live site is exploitable (C-1) | No attack testing was done |
| Real-user speed, Lighthouse scores and slow connections | Only local, unthrottled measurements were taken |
| Safari, Firefox and physical phones | Only Chrome with desktop and mobile screen sizes was used |
| Screen readers and measured colour contrast | No assistive-technology or automated accessibility test was run |
| Cloudflare build | The live site uses Vercel |
| Full text of every article | Facts were not checked line by line; only links, IDs, dates and structure |
