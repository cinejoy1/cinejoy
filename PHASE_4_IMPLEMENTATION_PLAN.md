# Phase 4 Implementation Plan

December 25, 2026. **Proposal only. Nothing here has started, and each batch needs approval.** Finding numbers refer to:

- **S, T, M, C:** `PHASE_4_SEO_AUDIT.md`
- **P:** `PHASE_4_PERFORMANCE_AUDIT.md`
- **A:** `PHASE_4_ACCESSIBILITY_AUDIT.md`

## 1. Overview

| Batch | Goal | Findings | Effort | Risk |
|---|---|---|---|---|
| 0 | Secure the current work and get it online | S-1, S-2, M-4 | Owner | – |
| 1 | Fix confirmed faults | A-1, A-3 to A-8, S-5 | Small | Low |
| 2 | Search basics and page selection | S-4, S-6, S-7, S-10, S-11, S-13, S-14, P-6 | Medium | Low to medium |
| 3 | Structured data | S-3, S-12 | Medium | Low |
| 4 | Speed on phones | P-1, P-2, P-3 | Medium | Medium |
| 5 | Readability and internal links | A-2, S-8, S-9 | Medium | Low |
| 6 | Clean-up, security, measurement | T-1 to T-6, M-1 to M-3 | Medium | Low to medium |
| 7 | Check on a real preview | S-1, P-4, P-8 | Small | Low |

P-5 (slow-connection fix) and P-7 (fonts) need no change now. M-5 and the content points C-1 to C-11 are owner decisions, except C-11, which is the same as A-8.

**Recommended order:** batch 1, then a preview and deployment on the current domain, then batches 2 to 6. The version after batch 1 already fixes the serious faults of the live site; batches 2 to 6 are improvements that can follow.

**Dependencies**

- Batch 1 comes first. The phone fault A-1 must not go live.
- Batch 3 follows batch 1, because both change the movie and TV page.
- Batch 7 needs GitHub access and `TMDB_API_KEY` in Vercel.
- No new package is needed for the website. Testing tools stay outside the project.

## 2. Batch 0: owner

| Step | Why |
|---|---|
| Approve a local commit of Phase 3 | All redesign work exists only as uncommitted files on one computer |
| Confirm who owns `cinejoy.media` and `cinejoy.pk` | The first does not exist in DNS; the second shows another streaming site named Cinejoy |
| Give this computer write access to GitHub, and decide whether the reports may be public | Without it nothing can be deployed |
| Export the Search Console reports for pages and performance | The only "before" picture; it cannot be recreated later |

## 3. Decisions needed

| # | Question | Recommendation | Batch |
|---|---|---|---|
| 1 | Set near-empty person pages to noindex (no biography and fewer than 4 titles, about 1 in 10)? | Yes | 2 |
| 2 | Make the three combined genres TV-only? | Yes; the addresses stay | 2 |
| 3 | Shorten the theme list in the sitemap, and leave out "sex", "erotic" and "erotic-movie"? | Yes; the pages stay online | 2 |
| 4 | Allow the About page in search? | Yes | 2 |
| 5 | Which popunder times are right: 30 seconds and 3 minutes, or 10 seconds and 1 minute? | Yours to decide, together with open decision 2 | 6 |
| 6 | Test a safer frame for banner ads? | Yes, on a preview and while watching ad income | 6 |
| 7 | Send events for search, watchlist, trailer and picker? | Yes, after the consent question is settled | 6 |
| 8 | Delete 32 unused pictures (54 MB) and unused code? | Yes; they stay in the Git history | 6 |
| 9 | Do you want an RSS feed? | Optional | 5 |
| 10 | Deploy on `flixtor.plus` first, or wait for the new domain? | Deploy first, so that a later drop or gain can be traced to one change | 7 |

## 4. Batches

### Batch 1: confirmed faults

**Work**
1. Let the video list shrink on phones (A-1), and fix the two pages that are too wide at 320 px (A-5).
2. Correct the name of the missing picture, and make `pnpm check:content` compare capital letters (A-6).
3. Choose the right theme when TMDB has two with the same name, and hide themes without titles from search (S-5).
4. Fix the video button name, the reviews window, the footer space and two heading levels (A-3, A-4, A-7, A-8).

**Files:** `TitlePage.tsx`, `TrailerButton.tsx`, `Reviews.tsx`, `PersonPage.tsx`, `SiteFooter.tsx`, `lib/server/keywords.ts`, `app/keyword/[slug]/page.tsx`, `app/sitemap.ts`, `scripts/check-content.mjs`, three articles (picture name and heading tags only).

**Done when**
- 100 random title pages and one page of every type are exactly 390 px wide in phone mode, and 320 px wide in the small-screen test.
- The bottom menu opens by tap on every tested page.
- `/keyword/new-york-city` shows titles, and no sitemap theme is empty.
- axe reports 0 violations on the pages and dialogs from the audit.
- `pnpm check:content` fails when a picture name differs only in capital letters.

### Batch 2: search basics and page selection

**Work**
1. Add the large image preview setting to every indexable page (S-4).
2. Apply decisions 1 to 4 (S-6, S-7, S-10, S-14).
3. Remove "with biography" from descriptions of people without one (S-6).
4. Shorten long titles, remove the double robots tag on 404 pages, and refresh the sitemap daily (S-11, S-13, P-6).

**Files:** `lib/metadata.ts`, `lib/genres.ts`, `lib/server/person-page.tsx`, `app/sitemap.ts`, `app/not-found.tsx`, movie and TV routes, `app/about/page.tsx`.

**Done when**
- Every sitemap page answers 200, is indexable, names itself as canonical and has `max-image-preview:large`.
- No noindex page is in the sitemap, and every noindex rule is written down with its reason.
- No genre page repeats the first page of another.
- No title is cut before the film's name and year; 65 characters or fewer wherever the name allows.
- All addresses that worked before still answer 200 or redirect.

### Batch 3: structured data

**Work**
1. Movie, TVSeries and Person data, only from facts visible on the page. **No ratings from TMDB.**
2. Breadcrumb data wherever breadcrumbs are visible.
3. Correct the article author type and the list count, and remove the old search box data (S-12).

**Files:** a new `lib/structured-data.ts`, `components/ui/Breadcrumbs.tsx`, `TitlePage.tsx`, `PersonPage.tsx`, list and article routes, `app/layout.tsx`.

**Done when**
- A script compares every marked-up value on 50 pages with the visible page and finds no difference.
- No page has two breadcrumb lists or two entries for the same thing.
- Google's Rich Results Test shows no errors for one page of every type. This needs a public address, so it happens in batch 7.

### Batch 4: speed on phones

**Work**, one step at a time, with a measurement after each:
1. Load pages in advance only on pointing or touch (P-1).
2. Limit the two recommendation rows to 12 titles, and send less data per card (P-2).
3. Combine the buttons of a list entry (P-2).
4. Send a smaller header picture to phones, then test AVIF (P-3).

**Files:** a new small link component, card components, `Filmography.tsx`, `ListEntryRow.tsx`, `HomeHero.tsx`, `TitlePage.tsx`, `next.config.ts`.

**Done when**, measured like the audit, with 5 runs per page and the middle value:

| Measure | Now | Target |
|---|---|---|
| Pages loaded in advance while scrolling | 20–52 | 5 or fewer |
| HTML of a movie page | 475 KB | 300 KB or less |
| HTML of the longest list | 761 KB | 450 KB or less |
| Scripts blocking, movie page | 1,070–1,460 ms | 600 ms or less |
| Scripts blocking, longest list | 2,090–2,710 ms | 1,000 ms or less |
| Largest element, homepage and movie | 2.7–4.3 s | 2.5 s or less |
| Layout shift | 0 | 0.05 or less |

The targets are goals, not promises. A step without a measurable gain is taken back.

### Batch 5: readability and internal links

**Work**
1. Darken header pictures and cards where text lies on them (A-2).
2. Put the first picker question in the HTML and add a short explanation (S-9). You approve the text.
3. Add an overview of all chosen themes to Discover (S-8).
4. Add an RSS feed, if wanted.

**Files:** `globals.css`, header and card components, `app/match/page.tsx`, `MoviePicker.tsx`, `app/discover/page.tsx`.

**Done when**
- Text on pictures reaches a contrast of 4.5 (large text 3.0) on 20 pages with bright pictures, at phone and computer size.
- Pictures of the main pages before and after show the same design.
- `/match` shows its first question and explanation without scripts, and the picker still passes its tests.
- Every theme in the sitemap has at least one link.

### Batch 6: clean-up, security, measurement

**Work**
1. Delete unused code, stray files and pictures after a reference check (T-4, T-5, decision 8).
2. Write the README and rename the package (T-6).
3. Test a script policy in report-only mode and a safer ad frame (T-1, T-2, decision 6).
4. Correct the popunder timing or its comments (T-3, decision 5).
5. Add the approved analytics events (M-2, M-3, decision 7).

**Done when**
- The build, lint and all tests pass, and lint shows 0 warnings.
- No used picture is missing, compared with capital letters.
- Ads, trailers and analytics work on a preview, and the report-only policy lists no surprise.
- A new developer can start the project using only the README.

### Batch 7: check on a real preview

**Work:** deploy to a Vercel preview after approval, then test before production.

**Done when**
- All sitemap pages answer correctly on the preview. Addresses with capital letters are tested too, because Windows and Vercel treat them differently.
- Speed is measured with and without ads (P-8), and for pages that are not stored yet (P-4).
- The structured-data test passes.
- After production, the sitemap is submitted in Search Console, and the indexing report is compared with the export from batch 0 after 2, 4 and 8 weeks.

## 5. Tests after every batch

1. Type check, lint, production build, `pnpm check:content` and `pnpm check:lists`.
2. The 29 interaction tests from Phase 3, including search, filters, picker and watchlist.
3. A crawl of all sitemap pages: status, title, canonical, robots, H1.
4. Phone, tablet and computer sizes, **with the corrected width check**.
5. axe on the audit pages, and the slow-connection test.
6. A search for the TMDB key in the files sent to the browser.
7. A comparison of all public addresses with the list from before the batch.

Each batch ends with a short report. Commits, pushes and deployments happen only after your approval.

## 6. Not in Phase 4

Domain move, logo, new design, rewriting articles, replacing "Watch Now", changing ad networks, and the upgrade to Next.js 16.
