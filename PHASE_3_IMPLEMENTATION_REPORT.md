# Phase 3 Implementation Report: Cinejoy redesign

December 25, 2026. Branch `phase-2-preview`. All Phase 3 work is local: **not committed, not pushed, not deployed.** The live site is unchanged.

Every public page now has the Cinejoy design. Two things cannot be finished without you: the logo, and the decisions in section 6. Test results are in `PHASE_3_TEST_RESULTS.md`. Pictures of the main pages are in `phase-3-screenshots/`.

## 1. Pages redesigned

| Page | What it offers now |
|---|---|
| Home | Rotating featured titles, trending movies, Movie Picker banner, popular TV, featured collections, genres, latest articles, questions and answers |
| Movies, TV Shows, Discover (new page) | Filters for genre, year, rating and language, plus sorting and title search. Everything is kept in the address, so Back, reload and sharing work |
| Genre and theme pages | The same filters and layout |
| Movie and TV details | Ratings with vote count, trailer, cast, pictures, reviews, crew, facts, seasons and episodes, and links to our own lists and articles about the title |
| Actor and crew pages | Biography, facts, and one filmography with role, type and order filters |
| Collections and "Movies Like" lists | Overview by category; numbered entries with rating, length, trailer and save button; related collections |
| Search | One search for movies, shows, people, collections and articles, with tabs. A quick search opens from the header or with the `/` key |
| Movie Picker | Up to six optional questions, movies or TV, Back, change an answer, "Try another", and a reason for every suggestion |
| Watchlist | Watchlist, favorites and history, with sorting, type filter, remove, undo and clear |
| Blog and articles | Categories, tags, article search, table of contents, related titles and articles |
| About, Contact, Privacy, Terms, Cookies | New layout; the meaning of the legal text is unchanged |
| 404 and error pages | New design with useful next steps |

## 2. Components

**New: 49 files in `components/`,** grouped by purpose and described in `PHASE_3_DESIGN_SYSTEM.md`.

| Group | Components |
|---|---|
| Basic | Button, Chip, Rating, PageHeader, SectionHeading, Breadcrumbs, Rail, Modal, EmptyState, Skeleton, ReadMore, CopyButton |
| Cards | TitleCard, PersonCard, CollectionCard, ArticleCard, SaveButton, FavoriteButton |
| Site frame | SiteHeader, MobileMenu, SiteFooter, InfoPage, Logo, AdSlot, StartWhenLoaded |
| Features | Home (4), browsing (3), movie and TV page (7), person (2), content (3), search (2), picker, library, contact form |

**Changed:** `LoadError`, `AdsterraAd` (dark background only), and most page files in `app/`.

**Removed:** 25 old components and the two large content files `lib/articles.ts` and `lib/lists.ts`, all replaced by new versions. They can be recovered from commit `15e20ba`.

**Packages:** none added. `motion` was removed because nothing uses it anymore.

## 3. Preserved

- TMDB requests from the server only, the limited API, retries, caching times, real 404 pages and security headers.
- All public addresses, redirects and the sitemap. The canonical domain is still `flixtor.plus`.
- Visitors' saved watchlists, favorites and history.
- "Watch Now" links, ad positions, the popunder, and analytics.
- The wording of all 8 lists and 8 articles. The only change is the brand name at the end of 4 articles.

## 4. Improved

- **Content files.** Each list and article is now one file in `content/`. `pnpm check:content` finds missing fields and wrong links before you publish. See `PHASE_3_CONTENT_MAINTENANCE_GUIDE.md`.
- **One address per person.** All links lead to one main page per person; the other addresses still work and point search engines to it.
- **Browse pages contain real links.** The first titles are in the HTML, so search engines can follow them.
- **Slow connections.** A bug in the React version inside Next.js 15 made some pages build twice when the connection was slow. A small file, `components/layout/StartWhenLoaded.tsx`, avoids it.
- **Popular TV** leaves out news, talk and soap shows by default, because daily shows filled the list.
- **Accessibility.** Labels on all controls, dialogs that work with the keyboard, visible focus, and respect for "reduce motion".

## 5. Differences you may notice

| Change | Reason |
|---|---|
| The picker's 30 "deep" questions and swiping are gone | Most answers did not affect the result. Every remaining question changes it |
| Social share buttons in the old footer are gone | Copy-link buttons on lists and articles replace them |
| Gender and TMDB popularity no longer appear on person pages | Little use to visitors |
| `#777777` became `#8C8C8C` for the quietest text | The original is too dark to read comfortably on cards |
| Some collections named in the brief, such as "Best Thriller Movies", do not exist | No list was invented. The homepage links to filtered TMDB results instead |

## 6. Open decisions

No recommendation from earlier reports was treated as approval. Each item is kept in one place, so a decision is a small change.

| Decision | Now | Where to change it |
|---|---|---|
| Watch Now | Still links to `play.flixtor.plus`. A "Where to Watch" section exists in code and stays hidden because there is no verified data | `lib/watch.ts` |
| Advertising | Same formats and networks as before | `components/ads/AdSlot.tsx`, `components/AdsterraPopunder.tsx` |
| Nick Reiner list | Online at its address with an "under review" note, and not promoted on the homepage. One entry (Stephen Colbert show) is still unconfirmed | Its file in `content/lists/` |
| Contact form | Off, with a clear message | Three settings in Vercel |
| Publishing system | Files in the project. A browser editor can use the same files later | `content/` |
| Analytics consent | Not added | `app/layout.tsx` |
| Cloudflare proxy | Not touched | Cloudflare account |

## 7. Not finished

1. **Logo.** The project has no Cinejoy logo. The name is shown as plain text, and the app icon and sharing picture are simple placeholders. Send the file as SVG, or PNG with a transparent background.
2. **Article authors.** Articles kept their existing author names, "Marcus Reynolds" on seven and "Entertainment Desk" on one. Please confirm that Marcus Reynolds is a real author or a name you want to use.
3. **Article dates.** Some articles were written before the film was released and need an editorial update.
4. **Legal pages** still need a legal adviser.
5. **Old files, unused but left in place:** `ContentLocker`, `ArticleWithAds`, `AdContainer`, `AdsterraAds`, `lib/anilist.ts`, `lib/blogData.ts`, `hooks/use-mobile.ts`, and the FlixTor images in `public/img`. Removing them belongs to Phase 4.
6. **Domain move** to `cinejoy.media` and `cinejoy.pk` stays in Phase 5.
7. **GitHub.** The Phase 2 commit still cannot be pushed: this computer's GitHub account has no write access to `flixtorplus/flixtor`. The repository is public, so decide first whether the reports should be in it.
