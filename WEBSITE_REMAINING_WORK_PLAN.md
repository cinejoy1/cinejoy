# FlixTor: Remaining Work Plan

Updated December 25, 2026. Finding numbers such as C-1 refer to `WEBSITE_FULL_AUDIT.md`. **Phases 2 and 2.5 are finished locally, except for the items below. Nothing is deployed. Phase 3 has not been started and needs the owner's approval.**

Effort: **S** one or two files, **M** several files, **L** a redesign or new structure.

## Decisions needed from the owner

Options and details are in `PHASE_2_5_OWNER_DECISIONS.md`, which numbers them 1 to 7. All are still open.

| # | Decision | Recommendation | Blocks |
|---|---|---|---|
| D-1 | Keep "Watch Now" links to `play.flixtor.plus`? | Replace them with "Where to watch" links to legal services, unless you hold rights to the streams | 3.2, 3.3, 4.4 |
| D-2 | Which ads stay? | Remove the popunder and the unused content locker; keep a few labelled, fixed-size banners | 3.2, 3.3, 4.6 |
| D-3 | How will you add lists and articles? | Option A below, unless you prefer never to edit files | 3.1 |
| D-5 | Keep the Nick Reiner list? | Unpublish it until a person has reviewed its claims and sources | 3.6 |
| D-6 | Where should contact messages go, and through which service? | Resend, which the form already supports | Contact form |
| D-7 | Ask for consent before analytics and ads? | Ask a legal adviser | Legal pages |
| D-8 | Turn on the Cloudflare proxy? | Only after Phase 2 is live and checked; see the caching plan | Cloudflare rollout |

D-4 is settled: hosting stays on Vercel, with Cloudflare as the CDN.

**Options for D-3**

| | A. One file per list or article | B. Browser editor that saves to the project | C. Hosted CMS |
|---|---|---|---|
| Adding content | Copy a template and fill in the fields | Fill in a form | Fill in a form |
| Cost and upkeep | None extra | Low | Another account, possibly paid |
| Setup effort | M | M–L | L |
| Best if | You or a developer are comfortable editing files | You want forms without another service | Several people will write content |

Option A can become option B later without rewriting content, because both use the same files.

## Phase 2: what is left

| Task | Depends on |
|---|---|
| Approve a commit and a branch, and add `TMDB_API_KEY` in Vercel | Owner |
| Preview deployment, checks, then production | Owner approval |
| Replace the old TMDB key about a week after production | A stable production version |
| Turn on the contact form and send a real test message | D-6 |
| Apply the "Watch Now", advertising and Nick Reiner decisions | D-1, D-2, D-5 |
| Legal review of the rewritten pages | Owner |
| Cloudflare rollout, starting with a separate test address | D-8 |

## Phase 3: Discovery experience and Cinejoy design

**Confirmed brand details for all design, UI/UX, SEO and migration work:**

| Item | Value |
|---|---|
| Brand name | Cinejoy |
| Main domain and keyword | `cinejoy.media`, "cinejoy" |
| Second domain and keyword | `cinejoy.pk`, "cine joy" |
| Style | Dark mode |
| Colors | Black and bright lime green, following the Cinejoy logo; white and light-gray text |

The logo file is still needed. The domain move itself stays in Phase 5.

| Task | Findings | Effort | Depends on | Done when |
|---|---|---|---|---|
| **3.1 Content system.** Move lists and articles to the format chosen in D-3, with field checks, categories, dates, an image-size limit and a short guide. | H-17, M-19 | M–L | D-3 | The owner can add a list and an article by following the guide; invalid content is rejected with a clear message |
| **3.2 One address per title and person.** Server-rendered pages and the shared link builder are done. | M-9, L-3 | M | — | Old addresses redirect to the one correct address |
| **3.3 Homepage.** Clear purpose, picker, featured lists, trending titles and recent articles. | H-13, H-15 | M | 3.1, D-1 | The H1 and a main action are visible without scrolling at 1366×768 and 390×844; layout shift is 0.1 or less |
| **3.4 Navigation and footer.** Clear names, visible labels at all widths and complete footer links. | M-14 | S–M | — | Every main section is reachable from header and footer; the menu works by keyboard |
| **3.5 Movie picker.** Short questionnaire with back button, movie or TV choice, optional streaming services, reasons for each suggestion and a clear "close match" label. | H-8 | M | — | Every answer changes the request; results explain why they match; no answer path ends without a suggestion or clear next step |
| **3.6 Lists and "Movies Like".** Browse by actor, genre and theme; relevant related lists; links from movie pages. | M-5, C-3 | M | 3.1, 3.2 | Each list links to related lists, and movies link back to lists that include them |
| **3.7 Search, filters and paging.** Titles, people and lists in one search; state stored in the URL. | M-4, M-6 | M | — | An actor's name finds that actor; Back restores filters and page |
| **3.8 Blog.** Category pages, clickable tags and related titles; update or merge old articles. | M-19 | M | 3.1 | Every article has a category; no article calls a released film upcoming |

**Risks**

- Redirects must cover all existing URLs in the sitemap before old links are removed.
- "Where to watch" availability varies by country and needs the attribution TMDB requires.

## Phase 4: Speed, search and quality

| Task | Findings | Effort | Depends on | Done when |
|---|---|---|---|---|
| **4.1 Remove loading delays.** The overlay and preload are gone; reduce the homepage size and load heavy features only when needed. | H-14, M-11, M-12 | S–M | 3.2, 3.3 | Text is visible without waiting for all files; layout shift is 0.1 or less on main templates |
| **4.2 Images.** Resize article images, load them lazily and delete unused files after a reference check. | M-11 | M | 3.1 | No article image exceeds 300 KB as delivered |
| **4.3 Feed.** The sitemap is done and the dead feed link is gone; add an RSS feed if wanted. | M-8 | S | 3.2 | The feed validates and lists every article |
| **4.4 Structured data.** Movies, TV shows, people, lists and breadcrumbs. | — | M | 3.2, D-1 | Test pages have no errors in a structured-data validator, and all marked-up data is visible |
| **4.5 Accessibility.** Text size, contrast, control names, focus order and forms. | M-14 | M | 3.3–3.5 | Automated checks show no serious issue; main tasks work by keyboard |
| **4.6 Script policy.** Basic headers are done; add a tested policy that limits scripts, and restrict ad frames. | M-15 | M | D-2 | Headers appear on the live site and pages work without policy errors |
| **4.7 Clean-up.** Unused code, packages, brand names, second hosting setup and duplicate configuration; README. | M-21, L-1, L-2, L-4 to L-7 | M | — | Lint passes and blocks deployment (done); the README explains setup and publishing |
| **4.8 Measurement.** Check analytics and Search Console with the owner; set up error and real-user speed reports. | M-20 | S–M | D-7 | The owner sees test visits in GA4 and the sitemap accepted in Search Console |

**Risks**

- A strict security policy can block ads or trailers, so start in report-only mode.
- Remove packages in small groups, with a build after each group.

## Checks for every phase

1. Type check, lint and production build.
2. Browser tests at desktop and mobile sizes.
3. The list and article content check.
4. Comparison with the speed baseline in `WEBSITE_CURRENT_STATE.md`.
5. A preview deployment approved by the owner before going live.
