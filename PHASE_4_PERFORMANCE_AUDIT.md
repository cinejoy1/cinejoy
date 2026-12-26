# Phase 4 Performance Audit

December 25, 2026. Audit only: no source file was changed.

## 1. Summary

- **On a computer the site is fast.** Lighthouse gave 100 for the homepage and 99 for a movie page.
- **On a phone it is good to middling.** Pages appear quickly and nothing moves while loading, but scripts and layout work keep movie pages and long lists busy.
- **The largest waste is loading pages in advance.** Scrolling through one page quietly loads 20 to 50 others.
- **The earlier slow-connection problem stays fixed.** No page was built twice, and there were no React errors.

## 2. How it was measured

A production build of the local code on one Windows 10 computer, with installed Chrome. Phone results come from Chrome imitating a phone. Ads, analytics and YouTube were blocked, so **real pages with ads will be slower**. These are not real visitor speeds; Vercel will also give different server times.

The computer was busy and had little free memory. The same page scored between 61 and 90, so read the ranges, not single scores.

## 3. Results

### Lighthouse, phone (simulated slow phone, 3 runs; Movies, list and article 2 runs)

| Page | Score | Largest element visible (LCP) | Scripts blocking (TBT) | Layout shift |
|---|---|---|---|---|
| Home | 61, 80, 90 | 3.0–4.2 s | 130–1,050 ms | 0 |
| Movies | 54, 89 | 2.6–4.4 s | 320–2,270 ms | 0 |
| Movie (Inception) | 60, 69, 70 | 2.7–4.3 s | 1,070–1,460 ms | 0 |
| Longest list (Brad Pitt) | 66, 69 | 2.4–2.7 s | 2,090–2,710 ms | 0 |
| Article (Dune: Part Three) | 88, 90 | 3.0–3.1 s | 140–290 ms | 0 |

"Good" is an LCP up to 2.5 s, TBT up to 200 ms and layout shift up to 0.1. Lighthouse's other scores on all pages: accessibility 100, SEO 100, best practices 96 to 100.

### Lighthouse, computer (1 run)

| Page | Score | LCP | TBT |
|---|---|---|---|
| Home | 100 | 0.8 s | 10 ms |
| Movie | 99 | 0.8 s | 20 ms |

The list was not measured in this mode, because the run ran out of time.

### Slow 4G and a four times slower processor (middle value of 2 to 3 loads)

| Page | First content | LCP | Buttons work | Reaction to a tap |
|---|---|---|---|---|
| About (simplest page) | 1.4 s | 1.4 s | 1.9 s | 96 ms |
| Home | 1.7 s | 1.8 s | 2.5 s | 176 ms |
| Movies | 1.4 s | 1.4 s | 2.4 s | 104 ms |
| Movie | 1.7 s | 2.0 s | 2.6 s | Button out of reach, see A-1 |
| Longest list | 1.7–1.9 s | 1.7–1.9 s | 2.2 s | 224–248 ms |

A tap reaction (INP) up to 200 ms counts as good. Only one tap was measured, so real INP needs real visitors.

### Page weight

| Page | HTML (compressed) | Tags in HTML | Loaded in advance while scrolling |
|---|---|---|---|
| Home | 412 KB (34 KB) | 1,152 | 40 pages, 434 KB |
| Movies | 123 KB (15 KB) | 639 | 37 pages, 570 KB |
| Movie | 475 KB (44 KB) | 1,313 | 52 pages, 542 KB |
| TV show | 484 KB (51 KB) | 1,291 | Not measured |
| Longest list | 761 KB (56 KB) | 2,576 | 20 pages, 352 KB |
| Person | 188 KB (25 KB) | 676 | 37 pages, 555 KB |

Scripts: 161 to 182 KB. Styles: 15 KB. Fonts: 117 KB in 2 files.

## 4. Findings

### P-1. Links load whole pages in advance
- **Affected:** all cards and links, mainly `TitleCard`, `PersonCard`, the filmography and theme chips.
- **Evidence:** last table, right column.
- **Impact:** 350 to 570 KB of extra phone data per page. Each advance load can also start a TMDB request and a page build on the server, which adds hosting cost. It also competes with the pictures the visitor is looking at.
- **Solution:** load in advance only when a visitor points at or touches a link. Keep it for the main menu.
- **Priority: High. Risk: Low.** Opening a page by tap may take slightly longer. **Approval: Batch**

### P-2. Movie, TV and list pages are heavy for phones
- **Affected:** `TitlePage.tsx`, `ListEntryRow.tsx`, `Rail.tsx`.
- **Evidence:** TBT above 1 second in every Lighthouse run. Layout and style work is the largest part (about 2.4 s on the simulated phone). A movie page holds up to 40 more cards in "You may also like" and "Similar". The longest list has 67 entries with up to four interactive buttons each.
- **Impact:** delayed taps and scrolling on cheap phones.
- **Solution:**
  - Limit both rows to 12 titles.
  - Send less data per card to the browser.
  - Combine the buttons of a list entry into one small component.
- **Tested idea:** drawing entries below the screen later gave no clear gain on the longest list, so it is not recommended yet.
- **Priority: High. Risk: Medium. Approval: Batch**

### P-3. The largest picture arrives late on phones
- **Affected:** homepage, movie and list headers; TV pages use the same header as movies.
- **Evidence:** the large background picture is the LCP element. On the homepage, one run spent 3.6 of 4.2 s loading it. Pictures are sent as WebP only.
- **Impact:** LCP is above 2.5 s in most phone runs.
- **Solution:** send a smaller picture to phones, because it lies under a dark layer. Then test the AVIF format, which makes files smaller but takes longer to prepare.
- **Priority: Medium. Risk: Low. Approval: Batch**

### P-4. The first visit to a page that is not stored yet
- **Affected:** all title, person and theme pages.
- **Evidence:** the middle value was 1.4 s (slowest 4.8 s) for 780 pages built during the crawl, with about 20 requests at once. Two single first visits took 0.2 s. The very first homepage visit after a build took 7.9 s in Phase 3, because its picture was still being prepared.
- **Impact:** search engines often request rarely visited pages, so they meet this case more than visitors do.
- **Solution:** measure on Vercel first. If needed, build the most popular 100 titles in advance.
- **Priority: Medium. Risk: Low. Approval: Batch**

### P-5. The slow-connection fix has a small price
- **Affected:** `components/layout/StartWhenLoaded.tsx`.
- **Evidence:** 0 React errors in all slow loads. Buttons start working 0.3 to 1.0 s after content appears.
- **Impact:** small. The page is readable meanwhile, and links work.
- **Solution:** keep it. Try to remove it only with an upgrade to Next.js 16, as a separate task.
- **Priority: Low. Risk: High if removed now. Approval: not needed to keep**

### P-6. The sitemap and theme pages are rebuilt every hour instead of every day
- **Affected:** `app/sitemap.ts`, `lib/server/tmdb.ts`, `app/keyword/[slug]/page.tsx`.
- **Evidence:** the build shows one hour, although the code asks for one day. The requests inside use one hour, and the shortest time wins.
- **Impact:** unnecessary TMDB requests and server work.
- **Solution:** give these requests a one-day lifetime.
- **Priority: Low. Risk: Low. Approval: Batch**

### P-7. Fonts
- **Affected:** `app/layout.tsx`.
- **Evidence:** 117 KB in two files. Text shows at once in a stand-in font, without layout shift.
- **Impact:** small.
- **Solution:** no change now. Check whether fewer characters or widths are possible if LCP stays above the target.
- **Priority: Low. Risk: Low. Approval: Batch**

### P-8. Speed with ads is unknown
- **Affected:** every page with a banner or the popunder.
- **Evidence:** ads were blocked in all tests, to avoid false ad views.
- **Impact:** ads are often the slowest part of a page.
- **Solution:** measure the preview with and without ads, with your agreement. Collect real visitor speeds after launch.
- **Priority: High. Risk: Low. Approval: Decision**

## 5. In order

- Layout shift is 0 to 0.001 on all measured pages.
- Pictures have the right size and load late below the screen.
- YouTube loads only after a click, except in three articles, where the player loads when it comes near the screen.
- No loading screen covers the content.
- Stored pages answer in about 0.01 to 0.1 s locally.
- `/api/catalog` answers are cached, and errors are not.

## 6. One unexplained event

The test browser's tab crashed twice on the movie page after a failed tap on the hidden menu button (A-1). It did not happen in about 20 later loads of that page. The page uses only 7 MB of script memory, and the computer was short of memory. Repeat this test after A-1 is fixed.
