# Phase 2.5: Deployment Readiness Report

December 25, 2026. **Nothing was deployed, committed or pushed. No Vercel, Cloudflare or DNS setting was changed, and the old TMDB key still works.** The design and branding are unchanged.

## Result

**The code is ready for a Preview deployment.** Production should follow only after the Preview passes the checks below.

Before the Preview, two things are needed from you: approval to commit and push a branch, and `TMDB_API_KEY` in Vercel. The open decisions are in `PHASE_2_5_OWNER_DECISIONS.md`.

## What was fixed

| Problem | Why it mattered | Fix |
|---|---|---|
| The project did not say which pnpm version it needs | Vercel picks [pnpm 9 or 10 for this lockfile](https://vercel.com/docs/package-managers), depending on the project's age. **pnpm 9 cannot install this project** | `packageManager` now names pnpm 11.23.0. Starting from pnpm 10, it switches to that version by itself |
| The project did not say which Node.js version it needs | Vercel [stopped supporting Node.js 20 on October 1, 2026](https://vercel.com/changelog/node-js-20-is-being-deprecated). An old project setting could break the build | `engines` now asks for Node.js 24, the version used in all tests. It [takes priority over the project setting](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) |
| `/genre/family` and `/keyword/family` had the same title | Phase 2 promised a different title for every page | Theme pages that share a name with a genre now say "Theme" in the title |

Changed files: `package.json` and `app/keyword/[slug]/page.tsx`. The Cloudflare plan was also extended. No other Phase 2 regressions were found.

## What was verified

The main test copied only the files git would contain into an empty folder, without `.env.local`. It was installed with pnpm 10 and built there, much as a hosting service would. **It is not the same as a real Vercel build.**

### Build and code

| Check | Result |
|---|---|
| Install and build from the clean copy | Pass |
| Build without `TMDB_API_KEY` | Stops with a clear message, as intended |
| Install with pnpm 9 | **Fails.** The live version's files fail in the same way, so your Vercel project probably uses version 10 or later |
| Type check | Pass |
| Lint | 0 errors, 34 warnings (loose types) |
| Known vulnerabilities, live packages | None |
| Known vulnerabilities, all packages | 2 moderate, only in linting tools |
| Next.js | 15.5.31, the newest 15.x release |
| Final build after the title fix | Pass, 46 of 46 pages generated |

### Secrets

| Check | Result |
|---|---|
| TMDB key in source, reports, browser files or built server files | Not found. It is only in your private `.env.local`, which git ignores |
| Browser requests to TMDB's data service, 36 page loads | 0 |
| Server-only files protected from browser use | Yes, all files that use the key or send email |
| Private environment files ever committed | None; only the empty example |
| Old TMDB key | Still in the git history and in the live site's code |
| Other keys | `ContentLocker.tsx` holds an advertising account key. The file is unused, so visitors do not receive it, but it is in the project |

### Pages and features

| Check | Result |
|---|---|
| Every sitemap page: status 200, own canonical, title, one main heading, description, indexable | 511 of 511 in the clean copy, 515 of 515 in the final build. The number changes with TMDB's data |
| Repeated titles across those pages | 1 pair found and fixed; none in the final build |
| 9 unknown addresses | All return 404 |
| 18 pages, desktop and mobile | 36 of 36 load; no JavaScript errors, failed requests or broken pictures |
| Genre, year and language filters; Top Rated; paging | Pass |
| Search, including people, symbols and no results | Pass |
| Movie picker: last answer, double click, skip, add | Pass |
| Crew, cast and theme links on a movie page | 30 of 30 open |
| Watchlist, old data and damaged data | Pass |
| Reviews window on 2 movies and 1 TV show: open, load more, failed load and "Try again", close | Pass |
| Lists compared with TMDB | 7 of 8 pass. The Stephen Colbert entry in the Nick Reiner list is unconfirmed |
| Contact form | Off, with a clear message; the API returns 503 |
| Loading errors and "Try again", in the browser and on the server | Pass |
| Ads, popunder and Watch Now links | Same places and code as the live version |

One link test failed once while several tests shared the server, one of which was simulating a TMDB outage. It passed twice when run alone.

### Not tested

- A real Vercel build or deployment, and anything in your Vercel or Cloudflare account.
- Real contact emails, ads and analytics. Ads and analytics were blocked during tests.
- Safari, Firefox, real phones and screen readers.

## Outstanding blockers

| Blocker | Blocks | Who |
|---|---|---|
| `TMDB_API_KEY` is not confirmed in Vercel | Every deployment | You |
| Approval to commit and push a branch | Preview | You |
| pnpm version on Vercel is unknown | Preview, only if it is 9 | First build log shows it |
| Decisions 1, 3 and 6 | Recommended before production, not technically required | You |
| Contact settings | Contact form only | You |

## Environment variables

Add them in Vercel under **Project > Settings > Environment Variables**. Never add `NEXT_PUBLIC_` to these names.

| Name | Development (your computer) | Preview | Production |
|---|---|---|---|
| `TMDB_API_KEY` | In `.env.local`, already there | **Required** | **Required** |
| `RESEND_API_KEY` | Leave out | Optional | After decision 4 |
| `CONTACT_TO_EMAIL` | Leave out | Optional; use a test inbox | After decision 4 |
| `CONTACT_FROM_EMAIL` | Leave out | Optional | After decision 4 |
| `GOOGLE_SITE_VERIFICATION` | Leave out | Leave out | Not needed: your DNS already has a Google record |
| `ENABLE_EXPERIMENTAL_COREPACK` | Leave out | Only if the build log shows pnpm 9; value `1` | Same as Preview |

- Mark the keys as **Secret**, so nobody can read them back.
- The three contact settings work only together. With one missing, the form stays off.
- Changes apply [only to new deployments](https://vercel.com/docs/environment-variables). Adding a variable does not affect the live site.

## Vercel settings to check

No `vercel.json` is needed. Look at these and compare them, without changing anything on the live project until you are ready:

| Setting | Expected |
|---|---|
| Framework | Next.js |
| Root directory | Empty |
| Install command | Default (pnpm is detected from the lockfile) |
| Build command | Default; it runs `next build` |
| Output directory | Default |
| Node.js version | Any; the project asks for 24 |
| Production branch | `main` |
| Plan | The Hobby plan is for [personal or non-commercial use](https://vercel.com/legal/terms); a site with ads probably needs Pro |

If an old command mentioning `opennextjs` or `wrangler` is set, remove it, because those tools are gone.

## Safe deployment sequence

**Do not push to `main` first.** If the project is connected to GitHub in the usual way, that would go straight to production.

### 1. Prepare

1. Answer at least decisions 1, 3 and 6, or accept that they stay as they are on the live site.
2. Check whether the GitHub repository is **private**. The reports describe open security and legal issues. If it is public, leave the report files out of the commit.
3. Add `TMDB_API_KEY` in Vercel for Preview and Production.
4. In Vercel, note which deployment is live now. That is your rollback target.

### 2. Preview

After your approval, these commands create a branch without touching production:

```
git switch -c phase-2-release
git add -A
git status
git commit
git push -u origin phase-2-release
```

At `git status`, make sure `.env.local` is **not** listed. Vercel then builds a Preview.

In the build log, check:
- pnpm 10 or 11 is used. If it is 9, set `ENABLE_EXPERIMENTAL_COREPACK` to `1` and redeploy.
- Node.js 24 is used.
- "Compiled successfully" and 46 generated pages appear.
- If the log says `TMDB_API_KEY is not set`, check that the variable is ticked for Preview.

### 3. Check the Preview

Open it in a browser, on a computer and a phone:

| Open | Expected |
|---|---|
| `/` | Movies and pictures appear; no loading screen |
| `/inception-27205`, `/tv/breaking-bad-1396` | Full page; the episode list opens |
| `/search/leonardo%20dicaprio` | The person is found |
| `/genre/science-fiction`, filter by a year | Results change |
| `/movies`, sort by Top Rated | Well-known titles |
| `/match` | All questions, then suggestions |
| `/list/leonardo-dicaprio-movies` | 13 movies; links open the right titles |
| Save a title, then `/library` | It is there |
| `/no-such-page` | The 404 page |
| `/contact` | "Not available", until it is set up |
| `/sitemap.xml` | About 510 addresses |
| Browser developer tools, Network tab | No requests to `api.themoviedb.org` |

Ads and analytics run on Previews too, so the popunder can open while you test.

### 4. Production

1. Merge the branch into `main` at a quiet time. Vercel builds and publishes it.
2. Repeat the checks on `https://cinejoy.media`. Also open `https://www.cinejoy.media` (it should forward) and `/finder` (it should open `/search`).
3. Watch the Vercel error logs for the first hour, then once a day for a week.
4. Watch Vercel's picture and function usage during the first week.

### 5. Replace the old TMDB key, about a week later

1. Create a new TMDB key and replace the value in Vercel.
2. Redeploy and check.
3. **Disable the old key only then.** The old version of the site has that key built in, so after this step it can no longer be used as a rollback.

### 6. Cloudflare, separately

Follow `PHASE_2_CLOUDFLARE_CACHING_PLAN.md`, only after decision 7. Do not combine it with the first deployment, or it will be unclear which change caused a problem.

## Rollback

| Situation | What to do |
|---|---|
| The Preview fails | Nothing. The live site is not affected |
| The production build fails | Nothing urgent. Vercel keeps the previous version online |
| Production is live but broken | In Vercel: **Deployments**, choose the previous production deployment, then **Instant Rollback** |
| Only one feature is broken | Fix it on a branch and go through a Preview again |

Know this before you need it:

- A rollback [uses the old build with its old variables](https://vercel.com/docs/instant-rollback). On the Hobby plan, only the immediately previous production deployment is available. An extra production deployment removes the pre-Phase 2 version from reach.
- After a rollback, Vercel **stops publishing new pushes automatically**. Promote a good deployment to turn that back on.
- Rolling back to the version before Phase 2 works only while the old TMDB key is active.
- After a rollback, undo the merge on `main` as well (`git revert`), so that the next push does not publish the same problem.
- Watchlists are stored in visitors' browsers and are not removed by a deployment or rollback.

## Cloudflare summary

Details, rules and tests are in the caching plan.

| Topic | Answer |
|---|---|
| Safe to cache | `/_next/static/*` and `/img/*`. Later, if needed, `GET /api/catalog/*` (public movie data) |
| Never cache | `/api/contact`, errors, search pages, `/.well-known/*`, and anything personal if accounts are added |
| Leave to Vercel | All pages and `/_next/image` |
| Main conflicts | Cloudflare's 4-hour browser cache default, "Cache Everything", "Flexible" HTTPS, and two caches with different clocks |
| DNS today | Cloudflare nameservers; `flixtor.plus` and `www` are DNS only, checked again today |
| Before switching on | A small change to the contact form's visitor limit, SSL mode Full (strict), and a test on a separate address |

## Brand details recorded for Phase 3

Cinejoy; `cinejoy.media` as the main domain and `cinejoy.pk` as the second; keywords "cinejoy" and "cine joy"; dark design in black and bright lime green with white and light-gray text. **None of this has been applied.** The logo file is still needed.
