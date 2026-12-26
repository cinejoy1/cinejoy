# Phase 3 Test Results

December 25, 2026. Tested on a production build of the local code, on one Windows 10 computer with installed Google Chrome (automated, headless). Phone and tablet results come from Chrome with a phone or tablet screen size, **not from real devices**. Ads, analytics and YouTube were blocked during the tests. Nothing was deployed.

## 1. Summary

| Check | Result |
|---|---|
| Type check | Pass (part of the production build) |
| ESLint | 0 errors, 17 warnings (34 after Phase 2.5). All are in two unused files: `ContentLocker` and `lib/anilist.ts` |
| Production build | Pass |
| Content check, `pnpm check:content` | Pass: 8 lists, 8 articles |
| List check against TMDB, `pnpm check:lists` | 7 of 8 lists pass. The Nick Reiner list has one unconfirmed entry, as before |
| Interaction tests | 29 of 29 pass, without console errors |
| Internal pages and links | 515 of 515 sitemap pages and about 420 other linked pages answer correctly |
| TMDB key in files sent to the browser | Not found |

The interaction tests, loading times, slow-connection test, and 12 of the 15 desktop and phone pages ran on the final build. The link, accessibility, tablet and wide-screen checks, and the watchlist, contact and 404 pages, ran on the builds just before it. The changes in between were small: a hidden heading, the title stand-in font, the loading order in search, and the layout of the featured blog article.

## 2. Pages by screen size

Checked on every page: status, exactly one H1, sideways scrolling, broken images, console errors, failed requests and layout shift.

| Size | Pages | Result |
|---|---|---|
| Desktop, 1440 × 900 | Home, movies, movie, TV show, person, collections, list, blog, article, picker, picker result, search, watchlist, contact, 404 | Pass |
| Phone, 390 × 844 | The same 15 pages | Pass, **except sideways scrolling on movie and TV pages** (see the correction below) |
| Tablet, 820 × 1180 | Home, movies, movie, list, picker, blog, genre, theme | Pass |
| Wide, 1920 × 900 | The same 8 pages as tablet | Pass |

**Correction, December 25, 2026 (Phase 4 audit):** the check for sideways scrolling did not work in phone mode. Many movie and TV pages are too wide on phones. See A-1 in `PHASE_4_ACCESSIBILITY_AUDIT.md`.

Layout shift was 0.03 or less on every page (0.1 or less counts as good).

Across the sitemap pages, there were no repeated titles, missing descriptions or wrong canonical addresses. The word "FlixTor" appears only in real web addresses in the Privacy Policy and Terms.

## 3. Interactions

| Area | Tested |
|---|---|
| Browsing | Filters in the address, reload, Back, Clear all; title search; no results; server error and retry; endless scrolling, "Load more" and returning to the same place |
| Search | Tabs, no results, error and retry, quick search by keyboard |
| Movie Picker | Movie and TV paths, Back, change an answer, try another, reload, restart, impossible combinations, error |
| Movie and TV pages | Picture viewer with arrow keys, reviews, seasons and episodes, "Watch Now" address unchanged |
| Watchlist | Add, remove, undo, sort, clear; damaged saved data; browser storage switched off |
| Content | Blog filters, article contents list, list pages, "under review" note |
| Other | Phone menu, homepage featured titles, contact form stays off, 404 pages and old addresses |

## 4. Accessibility

A script checked 20 pages, 8 of them also at phone size: control names, picture descriptions, form labels, heading order, repeated ids, text contrast, button size and visible keyboard focus.

- One problem was found and fixed: a missing heading level on browse pages.
- The script reported two fields without visible focus. They have a focus border that fades in, and the script most likely measured too early. Please check this by eye.
- Contrast of text on top of pictures could not be measured.
- This is not a full audit. No screen reader was used.

## 5. Problems found and fixed while testing

| Problem | Before | After |
|---|---|---|
| React error #418 on slow connections: the page was built twice | Homepage 14 of 14 slow loads, one list 6 of 14 | 0 of 128 slow loads |
| Content moved when the title font arrived on phones | Homepage 0.14 | 0 |
| Search results pushed collections down | 0.09 | 0 |
| Arrow keys in the picture viewer worked only after a click | Failed | Works |
| Newest article appeared twice on the blog page | Yes | No |
| Featured blog title was squeezed on tablets | Yes | No |

## 6. Loading, local figures

Time until the largest element is visible, at 1366 × 768, five loads each with an empty browser cache. These are **not** Lighthouse scores or real visitor speeds, and the computer was busy with other programs.

| Page | Time | JavaScript |
|---|---|---|
| Home | 0.3–0.4 s | 170 KB |
| Movies | 0.2–1.2 s | 170 KB |
| Movie detail | 0.4–0.9 s | 174 KB |
| List | 0.5–0.9 s | 179 KB |
| Article | 0.5–0.8 s | 164 KB |
| Movie Picker | 0.2–0.5 s | 168 KB |

The very first homepage load after a new build took 7.9 s, because the server still had to download and shrink the main picture. Later loads use the stored copy. Measure this again on the preview deployment.

## 7. Not tested

- Safari, Firefox, Edge, real phones and tablets, and screen readers.
- Pages with live ads, analytics and YouTube videos.
- Sending a contact message: the form is off.
- Vercel, Cloudflare and the live domain with this version.
- Structured data in Google's validator.

## 8. Known issues

1. The logo, app icon and sharing picture are placeholders.
2. A theme or genre page counts more than 20,000 titles as "More than 20,000", because TMDB stops counting there.
3. One entry of the Nick Reiner list is unconfirmed.
4. Next.js 15.5.31, the newest version 15, still contains the React bug from section 5. The site avoids it with a small file.
