# FlixTor Phase 2: Implementation Report

December 25, 2026. Everything here is local and uncommitted. **Nothing was deployed, and no DNS, Vercel or Cloudflare setting was changed.** Test evidence is in `PHASE_2_TEST_RESULTS.md`. Caching is in `PHASE_2_CLOUDFLARE_CACHING_PLAN.md`.

## Summary

- The website is secure at package level, uses correct data, and no longer sends the TMDB key to browsers.
- The faults reproduced in Phase 1 are fixed and tested.
- The contact form is finished but cannot deliver messages until you choose a destination.
- "Watch Now" links, ads and the Nick Reiner list are unchanged, waiting for your decisions.

## Before you deploy

The full, newer deployment steps are in `PHASE_2_5_DEPLOYMENT_READINESS_REPORT.md`.

Add these in Vercel under **Project > Settings > Environment Variables**, for Production and Preview. Do not add `NEXT_PUBLIC_` to any name, because that would make the value public.

| Name | Needed | Purpose |
|---|---|---|
| `TMDB_API_KEY` | **Yes.** Without it the build stops with a clear message | TMDB key (v3) or read access token (v4) |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | For the contact form, all three | Sending contact messages |
| `GOOGLE_SITE_VERIFICATION` | No | Your domain already has a Google verification record in DNS |

Vercel applies changed variables only to new deployments.

**Replacing the old TMDB key:** the old key is public in the live site's code and in the git history. In this order:

1. Deploy this version and check that movie pages load.
2. Create a new key at TMDB and put it in Vercel.
3. Deploy again and check.
4. Only then disable the old key.

## What changed

### Security and packages (step 1)

- Next.js went from 15.5.18 to 15.5.31. Known package vulnerabilities went from 6 critical and 88 high to 0 of each.
- Ten unused packages and the Cloudflare Workers setup were removed. Details are in `PHASE_2_STEP_1_REPORT.md`.
- Real security headers are now sent. The old ones were page tags that browsers ignore.

### TMDB protection

- All TMDB requests now start on the server, in `lib/server/`. The build fails if browser code tries to use those files.
- Browsers use `/api/catalog/...`, which accepts only a fixed list of request types and checks every parameter.
- Results are stored for 30 minutes to 24 hours, depending on the data. Repeat visits do not contact TMDB again.
- Failed and rate-limited requests are tried up to three times, with a pause. Errors are never stored.

### Page identity

- Every page has its own title, description and canonical address. Before, list pages pointed to `/list`, genre pages to `/genre/undefined`, and `/movies` and `/tv` to the homepage.
- Unknown addresses return a real 404 instead of 200.
- The sitemap lists only valid pages, and only articles carry dates, because only they have true ones.
- Movie, TV, person, list and article pages now contain their text in the first response, not only after scripts run.

### Lists

- About 60 wrong TMDB IDs were corrected using the actors' own credits. TV entries now open the TV show instead of an unrelated movie.
- The Leonardo DiCaprio (13) and Brad Pitt (67) lists pass the check.
- Two entries were removed: **The Hating Game** (Sydney Sweeney is not in it) and **Touch of Evil (2011)** (not on TMDB).
- Three entries stay with a note because TMDB does not credit the actor: Arco, Lego Masters and No Way Out.
- `pnpm check:lists` compares every entry with TMDB. Run it after changing a list.

### Repaired features

| Feature | Fix |
|---|---|
| `/finder` | Redirects to `/search`, which has the same filters |
| Search | Finds people as well as titles; `/search` works without a search term |
| Genre, year and language filters | Change the results; Science Fiction and the TV genres are no longer empty |
| Top Rated | Needs a minimum number of votes, so obscure 10.0 titles are gone |
| Theme pages | Found by name instead of wrong stored numbers |
| Crew and actor links | Lead to the matching page |
| Movie picker | Uses the last answer; "Slow-burn" no longer adds horror; pacing no longer changes the chosen length; skipped movies stay skipped |
| Reviews and ratings | Real TMDB reviews; the invented rating breakdown is gone |
| Articles | Ads no longer break the page structure, and the React error is gone |
| Watchlist, favorites, history | Damaged browser data no longer crashes pages; older saved entries still open |
| Trailers on the homepage | The sound button works; players load only when needed |
| Mobile menu | Closes with Escape |
| Copy and share buttons | Say so when copying fails |

### Contact form

- Messages are checked in the browser and on the server, then sent by email through Resend. Success appears only after Resend confirms it accepted the message.
- Spam protection: a hidden field, a minimum time, a block on requests from other websites, and 5 messages per visitor in 10 minutes.
- Without the three settings, the form is switched off and says it is unavailable.
- **Resend was my choice, to be confirmed by you.** Another provider means changing one file, `lib/server/contact.ts`.

### Wording and legal pages

- Free streaming, exclusivity and Ultra HD claims were removed, along with invented runtimes and statistics.
- Buttons labelled "Watch Now" or "Play Now" that only opened a details page now say so. Real stream links are unchanged.
- The privacy, cookie, terms and about pages claimed that there were no ads or trackers, and that accounts exist. They now describe the real scripts and storage. **Have a legal adviser review them.** They make no claim of legal compliance.
- The required TMDB notice is in the footer.
- Unverified social profiles and `contact@flixtor.plus` were removed from the hidden page data. The domain has no mail records.
- "Cineby" was replaced in the articles.

### Loading and errors

- **The full-screen loading animation is gone.** It hid finished pages for two to four seconds. To restore it, bring back `components/Loading.tsx` from git.
- Pages show loading, error and "Try again" states.
- If TMDB is down, stored pages stay online. Pages that are not stored yet show a clear message.

## Files

New main files:

- `lib/server/`: TMDB access, people, homepage data, keywords, contact delivery
- `app/api/catalog/`, `app/api/contact/`: the two server endpoints
- `lib/metadata.ts`, `lib/links.ts`, `lib/genres.ts`, `lib/match.ts`, `lib/saved-titles.ts`, `lib/contact.ts`: shared rules
- `app/error.tsx`, `app/global-error.tsx`, `pages/500.tsx`: error screens
- `scripts/check-lists.mjs`: list check

Nearly every page in `app/` and most files in `components/` were changed. `git status` shows the full list.

Removed, and recoverable from git: seven `layout.tsx` files whose metadata moved into the pages, `lib/tmdb.ts` (held the public key), `Loading.tsx`, three unused components, and the old hosting and lint configuration.

## Items waiting for your decision

| # | Item | Where | Choice needed |
|---|---|---|---|
| 1 | "Watch Now" links to `play.flixtor.plus` | One per movie page; one per episode on TV pages; the button that opens the episode list | Do you hold rights to these streams? If not, I recommend replacing them with "Where to watch" links to legal services |
| 2 | Popunder ad | Every page: armed 10 seconds after arrival, then again 1 minute after each click. The code comments say 30 seconds and 3 minutes | Keep or remove. I recommend removing it |
| 3 | Banner ads | Homepage, list, article, movie and TV pages | Which ones stay |
| 4 | Content locker | `components/ContentLocker.tsx`: unused, contains an affiliate key and a link to another streaming site | I recommend deleting it and replacing the key |
| 5 | Nick Reiner list | `/list/nick-reiner-movies-tv-shows`: 2 entries about a real person. TMDB does not confirm the Stephen Colbert appearance | Keep, correct or unpublish. I recommend unpublishing until its claims are checked |
| 6 | Contact messages | Contact form | Destination address, and Resend or another service |
| 7 | Consent for analytics and ads | All pages. Nothing asks visitors before these scripts load | Ask a legal adviser whether your visitors' countries require it |
| 8 | New lists and articles | Now edited in large code files | How you want to publish. Needed for Phase 3 |
| 9 | Cloudflare proxy | See the caching plan | Whether to turn it on after deployment |

## What remains

- Real email delivery is untested until the contact settings exist. It was tested with a stand-in.
- Google Analytics may not be receiving data: the page loads Tag Manager, but not the separate Google Analytics script. Check it in your account.
- Homepage HTML is about 1 MB before compression and 90 KB as sent. This belongs with the Phase 3 homepage redesign.
- Very small text, homepage links to lists and articles, and filters in the address bar belong to later phases.
- `lib/blogData.ts`, `lib/anilist.ts` and three unused ad components were left in place.
- Two moderate advisories remain in the linting tools. They do not reach the website.
- `MOVIE_WEBSITE_5_PHASE_PLAN.md`, mentioned in your brief, is not in the project folder.
