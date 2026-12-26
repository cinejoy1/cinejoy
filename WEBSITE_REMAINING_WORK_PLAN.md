# Cinejoy (formerly FlixTor): Remaining Work Plan

Updated December 25, 2026. Finding numbers such as C-1 refer to `WEBSITE_FULL_AUDIT.md`. **Phases 2, 2.5 and 3 are finished locally, except for the items below. Nothing is pushed or deployed. The Phase 4 audit is finished; its changes need the owner's approval.**

Effort: **S** one or two files, **M** several files, **L** a redesign or new structure.

## Decisions needed from the owner

Options and details are in `PHASE_2_5_OWNER_DECISIONS.md`, which numbers them 1 to 7. All are still open.

| # | Decision | Recommendation | Blocks |
|---|---|---|---|
| D-1 | **Decided December 26, 2026: keep them.** Keep "Watch Now" links to `play.flixtor.plus`? | Replace them with "Where to watch" links to legal services, unless you hold rights to the streams | 4.4 |
| D-2 | **Partly decided December 26, 2026: the owner supplied new codes for the 300 × 250 banner and the popunder, so both stay.** Open: the unused content locker. Which ads stay? | Remove the popunder and the unused content locker; keep a few labelled, fixed-size banners | 4.6 |
| D-3 | How will you add lists and articles? | Option A below is built, because every option needs these files. Decide whether you also want a browser editor (B) | Browser editor |
| D-5 | Keep the Nick Reiner list? | Unpublish it until a person has reviewed its claims and sources | Promotion of this list |
| D-6 | Where should contact messages go, and through which service? | Resend, which the form already supports | Contact form |
| D-7 | Ask for consent before analytics and ads? | Ask a legal adviser | Legal pages |
| D-8 | Turn on the Cloudflare proxy? | Only after Phase 2 is live and checked; see the caching plan | Cloudflare rollout |

**New after the Phase 4 audit**

| # | Decision | Recommendation | Blocks |
|---|---|---|---|
| D-9 | Who owns `cinejoy.pk`? (`cinejoy.media` is settled: it is live) | Settle this before using it: it shows an existing streaming site | Phase 5 and the brand |
| D-10 | When to deploy? | After batch 1 of Phase 4, on the current domain. The live site has serious indexing faults | All search gains |
| D-11 | Which pages stay out of search? | See `PHASE_4_IMPLEMENTATION_PLAN.md`, section 3 | Batch 2 |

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
| Give this computer's GitHub account write access to `flixtorplus/flixtor`, or sign in with another account. The Phase 2 commit `15e20ba` is waiting | Owner |
| Decide whether the reports may be in the public repository | Owner |
| Add `TMDB_API_KEY` in Vercel | Owner |
| Preview deployment, checks, then production | Owner approval |
| Replace the old TMDB key about a week after production | A stable production version |
| Turn on the contact form and send a real test message | D-6 |
| Apply the "Watch Now", advertising and Nick Reiner decisions | D-1, D-2, D-5 |
| Legal review of the rewritten pages | Owner |
| Cloudflare rollout, starting with a separate test address | D-8 |

## Phase 3: what is left

The redesign is finished; see `PHASE_3_IMPLEMENTATION_REPORT.md`.

| Task | Depends on |
|---|---|
| Approve the design and a commit of Phase 3 | Owner |
| Read and approve the rewritten articles and collections (signed "Cinejoy") | Owner |
| "Where to Watch" with real offers. The hidden section is ready; TMDB requires attribution for this data | D-1 |

## Phase 4: Speed, search and quality

The audit is finished. The batches, tests and acceptance criteria are in `PHASE_4_IMPLEMENTATION_PLAN.md`; finding numbers refer to the three Phase 4 audits. Nothing has been changed yet.

| Batch | Content | Effort | Earlier task | Depends on |
|---|---|---|---|---|
| 1. Confirmed faults | Phone width, missing picture, empty theme page, small accessibility faults | S | 4.5 | Plan approval |
| 2. Search basics | Image previews, titles, sitemap, near-empty pages, genre overlap | M | 4.3 | D-11 |
| 3. Structured data | Movies, TV shows, people, breadcrumbs | M | 4.4 | Batch 1 |
| 4. Speed | Loading in advance, lighter pages, header pictures | M | 4.1, 4.2 | Batch 1 |
| 5. Readability and links | Contrast on pictures, picker text, theme overview, optional RSS feed | M | 4.3, 4.5 | Approval of short texts |
| 6. Clean-up, security, measurement | Unused files, README, script policy, search events | M | 4.6, 4.7, 4.8 | D-2, D-7 |
| 7. Check on a preview | Speed on Vercel, structured-data test, Search Console | S | 4.1, 4.8 | GitHub access, D-10 |

The editorial points in `PHASE_4_SEO_AUDIT.md`, section 7, were mostly handled by the rewrite of December 25, 2026. Still open: C-1 (little original text on title pages), C-8 (very long actor lists) and C-9 (whether the Nick Reiner page stays).

**Risks**

- A strict security policy can block ads or trailers, so start in report-only mode.
- New noindex rules take pages out of search, so each one needs approval.

## Phase 5: Domain and brand move

Move to `cinejoy.media` with `cinejoy.pk` as the second domain: canonical addresses, redirects from `flixtor.plus`, sitemap, Search Console and analytics.

**Done on December 26, 2026, at the owner's request:** all addresses in the code (canonical, sharing, sitemap, robots, structured data, legal pages) use `cinejoy.media`.

**Still open:** permanent redirects from `flixtor.plus` page by page, Search Console, the analytics settings, the player's address and `cinejoy.pk`. Each needs the owner's approval.

An upgrade to Next.js 16 should be planned as a separate task. It may make `components/layout/StartWhenLoaded.tsx` unnecessary.

## Checks for every phase

1. Type check, lint and production build.
2. Browser tests at desktop and mobile sizes.
3. The content check (`pnpm check:content`) and the list check (`pnpm check:lists`).
4. Comparison with the speed baseline in `WEBSITE_CURRENT_STATE.md`.
5. A preview deployment approved by the owner before going live.
