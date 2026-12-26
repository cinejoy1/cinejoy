# Phase 4 SEO Audit

December 25, 2026. Audit only: no source file was changed, and nothing was committed, pushed or deployed. Speed and accessibility have their own reports. The work order is in `PHASE_4_IMPLEMENTATION_PLAN.md`.

## 1. Summary

1. **The live site has serious indexing faults.** Movie and list pages contain only "Loading..." in their HTML, many pages name the wrong page as the original, and unknown addresses answer "200 OK". The local version fixes all of this, but it is not deployed.
2. **The planned domains are not ready.** `cinejoy.media` does not exist in public DNS. `cinejoy.pk` shows an existing free-streaming site that already uses the name Cinejoy.
3. **The local version is technically sound.** All 514 sitemap pages answer correctly, with one H1, a unique title, a description and a correct canonical address. The main gaps are missing structured data, a lost image-preview setting, one empty theme page, overlapping genre pages and many near-empty person pages.
4. **The main long-term risk is little original content.** Almost all movie, TV, person and theme pages consist of TMDB data. The 8 articles and 8 lists are the only original text.

## 2. How it was checked

| Source | What |
|---|---|
| Code | All routes, metadata, sitemap, robots, links, structured data, ads and analytics |
| Local production build | HTML as a search engine receives it, without scripts: all 514 sitemap pages and a random sample of 300 of about 16,700 other linked pages |
| Live site | 13 page addresses, `robots.txt`, `sitemap.xml`, headers and DNS, from outside |
| Google's documentation | Rules for structured data, robots tags, sitemaps and spam |

**Not available:** Search Console, GA4 reports, rankings, and which pages Google has actually indexed. I did not estimate them. Google's Rich Results Test needs a public address, so structured data was only read, not validated.

**Project state:** branch `phase-2-preview`, commit `15e20ba`. Phase 3 is not committed: 113 changed, new or deleted paths, none staged. No source file changed after the Phase 3 reports. Type check, lint (0 errors, 17 warnings) and production build pass.

## 3. Current indexing situation

### Live site (`flixtor.plus`, old version)

| Page | What a search engine receives |
|---|---|
| Homepage, `/list`, `/blog` | Normal pages |
| Movie page (Dune) | The text "Loading..." and no H1 text. The canonical is correct |
| List (Movies Like Dune) | "Loading collection...". Its canonical points to `/list`, and its title is the title of the overview |
| `/movies`, `/tv`, `/search/dune` | Homepage title. The canonical points to the homepage |
| `/genre/horror` | Title "Watch Best Movies Movies...". The canonical is `/genre/undefined` |
| TV and person pages | Correct canonical, but no H1 text |
| Article | Full text and correct canonical |
| Unknown address | "200 OK" instead of 404, with noindex |

A wrong canonical asks Google to index a different page. Google can run scripts, so some of these pages may still be indexed, but later and less reliably. **Search Console is the only way to know.** The domain has a Google verification record in DNS, so a property probably exists.

### Local version

- 514 of 514 sitemap addresses answer 200, are indexable and name themselves as canonical.
- Titles, descriptions, headings, text and links are in the HTML without scripts. The Movie Picker is the exception (S-9).
- Filter addresses such as `/movies?genre=horror`, and wrong name parts such as `/any-name-27205`, point to the right canonical.
- Unknown addresses return a real 404. Old genre names and `/finder` redirect permanently.
- Search, watchlist, about, contact and legal pages are noindex.

## 4. Findings: technical SEO

Priority, risk of the change, and approval are at the end of each finding. "Batch" means that approving the plan is enough. "Decision" means a separate choice is needed.

### S-1. The indexing fixes are not live
- **Affected:** every page type in the live table above.
- **Evidence:** live HTML compared with the local build.
- **Impact:** list, genre and browse pages can hardly rank under their own address.
- **Solution:** commit, push to a preview, check it, then deploy. No Phase 4 work helps before this.
- **Priority: Critical. Risk: Medium. Approval: Decision** (deployment, GitHub access)

### S-2. The planned domains are not under visible control
- **Affected:** Phase 5, and the brand itself.
- **Evidence:** DNS answers "Non-existent domain" for `cinejoy.media`. `cinejoy.pk` shows a site titled "Cinejoy", described as "Stream Thousands of Movies & TV Shows Free on Cinejoy", using other servers (DDoS-Guard) and other code. Its keywords also name `cinejoy.to`.
- **Impact:** the main domain may be unregistered. A search for "cinejoy" may already lead to another service, and visitors may confuse the two.
- **Solution:** confirm who owns each domain. If `cinejoy.pk` is not yours, reconsider the name before more brand work. If it is yours, decide what happens to that site.
- **Priority: Critical. Risk: none for the code. Approval: Decision**

### S-3. Movie, TV and person pages have no structured data of their own
- **Affected:** `components/title/TitlePage.tsx`, `components/person/PersonPage.tsx`; 352 sitemap pages and every person page.
- **Evidence:** they contain only WebSite and Organization data. All sampled genre, theme, person and title pages show breadcrumbs without matching data.
- **Impact:** search engines must guess what the page is about. Google shows movie data only as a mobile carousel, so do not expect large visual changes. It does not mention TV series.
- **Solution:** add Movie, TVSeries, Person and BreadcrumbList from data already shown on the page. **Do not mark up TMDB ratings:** Google says "Don't aggregate reviews or ratings from other websites."
- **Priority: High. Risk: Low. Approval: Batch**

### S-4. Large image previews are switched off by accident
- **Affected:** `lib/metadata.ts`, every indexable page.
- **Evidence:** the layout sets `max-image-preview:large`, but each page replaces it with plain `index, follow`. Only 404 pages still carry it.
- **Impact:** Google may show only a default-size picture in results.
- **Solution:** add the setting in `pageMetadata()`.
- **Priority: High. Risk: Low. Approval: Batch**

### S-5. The "New York City" theme page is empty, and "Dystopian" is almost empty
- **Affected:** `lib/server/keywords.ts`, `/keyword/new-york-city`, `/keyword/dystopian`.
- **Evidence:** TMDB has two themes named "New York City". The code takes the first one (0 movies); the other has 2,251. "Dystopian" has 16 titles.
- **Impact:** an empty page is in the sitemap, and movie pages link to it.
- **Solution:** when names are equal, choose the theme that has titles. Leave themes without titles out of the sitemap and set them to noindex.
- **Priority: High. Risk: Low. Approval: Batch**

### S-6. Many person pages are almost empty
- **Affected:** the seven person routes; about 6,200 people are linked from sitemap pages alone.
- **Evidence:** of 110 random people, 42 have no biography, and 11 have no biography and fewer than four titles. Descriptions of the 42 promise "with biography".
- **Impact:** search engines spend time on pages that offer visitors nothing.
- **Solution:** set noindex, but keep links followed, for people with no biography and fewer than four titles. Correct the description.
- **Priority: Medium. Risk: Low to Medium. Approval: Decision** (new noindex rule)

### S-7. Five pairs of genre pages show the same titles
- **Affected:** `lib/genres.ts`. `action-adventure` repeats `action` and `adventure`; `sci-fi-fantasy` repeats `science-fiction` and `fantasy`; `war-politics` repeats `war`.
- **Evidence:** in each pair, every title on the shorter first page is also on the other.
- **Impact:** the pages compete with each other for the same searches.
- **Solution:** make the three combined genres TV-only, because TMDB uses them only for TV. The addresses stay the same.
- **Priority: Medium. Risk: Low. Approval: Decision** (page content changes)

### S-8. 122 sitemap pages have no link from another sitemap page
- **Affected:** 51 movies, 39 TV shows and 32 themes.
- **Evidence:** links in the main content of all 514 pages. Pages outside the sitemap may still link to them.
- **Impact:** they are harder to find and look unimportant.
- **Solution:** add a page that lists all chosen themes. Titles can be reached through more links on browse and genre pages.
- **Priority: Medium. Risk: Low. Approval: Batch**

### S-9. The Movie Picker has almost no text without scripts
- **Affected:** `app/match/page.tsx`.
- **Evidence:** 25 words in the main content. The first question is missing from the HTML. Only the homepage links to it in its content, apart from the menu and footer.
- **Impact:** one of the site's few original features can hardly be found through search.
- **Solution:** send the first question in the HTML, and add a short explanation of how it works. Results stay unindexed variations of `/match`.
- **Priority: Medium. Risk: Low. Approval: Batch**, with your approval of the text

### S-10. Theme pages: weak or sensitive choices
- **Affected:** the `KEYWORDS` list in `app/sitemap.ts`, 112 pages.
- **Evidence:** 8 themes have fewer than 60 titles. Some are words nobody searches for as a movie theme, such as "complex", "critical" and "admiring". Three are "sex", "erotic" and "erotic-movie".
- **Impact:** low-value pages, and possible limits by SafeSearch or advertisers.
- **Solution:** keep about 50 to 60 clear themes in the sitemap. The other pages stay online.
- **Priority: Medium. Risk: Low. Approval: Decision** (which themes)

### S-11. Long titles
- **Affected:** 104 of 352 movie and TV pages in the sitemap exceed 60 characters, up to 91.
- **Evidence:** for example, "The Lord of the Rings: The Fellowship of the Ring (2001): Cast, Trailer & Ratings | Cinejoy".
- **Impact:** the end may be cut off in results. This is not an error.
- **Solution:** shorten the ending when the title is long.
- **Priority: Low. Risk: Low. Approval: Batch**

### S-12. Small faults in existing structured data
- **Affected:** `app/layout.tsx`, `app/list/[slug]/page.tsx`, `app/blog/[slug]/page.tsx`.
- **Evidence and solution:**
  - "Entertainment Desk" is marked as a person. Use Organization.
  - "20 Movies Like Dune" lists 21 entries, because the film it is based on is counted first. Leave that film out.
  - The search box markup has had no effect since November 2024. It is harmless and can go.
  - Organization has no logo. Add it when the logo arrives.
- **Impact:** small, but these are wrong or useless statements.
- **Priority: Low. Risk: Low. Approval: Batch**

### S-13. Small technical points

| Point | Evidence | Solution |
|---|---|---|
| 404 pages carry `noindex` and `index, follow` together | HTML of unknown addresses | Remove the second. The 404 status already prevents indexing |
| `/favicon.ico` returns 404 | Local build | Added with the logo on December 26, 2026 |
| No RSS feed | `/feed.xml` and `/rss.xml` return 404 | Add one for articles if you want it |
| Accents break addresses, such as `les-mis-rables` | 2 clear cases in the sitemap | Leave as they are, or change with redirects in Phase 5 |
| `www` redirects temporarily (307) | Live site | Make it permanent in Vercel |
| The sitemap is rebuilt hourly, not daily | Build output | See P-6 |

- **Affected:** as listed. **Impact:** small.
- **Priority: Low. Risk: Low. Approval: Batch**; Vercel setting and address changes: **Decision**

### S-14. "About" is excluded from search
- **Affected:** `app/about/page.tsx`.
- **Evidence:** deliberate `noindex`. The page explains who is behind the site.
- **Impact:** small. An indexable About page can help people find out who runs the site.
- **Solution:** allow indexing. All other noindex rules are right and stay.
- **Priority: Low. Risk: Low. Approval: Decision** (removes a noindex)

### Checked and in order
Canonicals, robots.txt, sitemap format (514 unique addresses; dates only on articles), sharing titles and pictures, one H1 per page, picture descriptions, real links in the HTML, noindex on search and watchlist, server-only TMDB requests.

## 5. Findings: security and technical cleanup

| ID | Problem and evidence | Affected | Impact | Solution | Priority | Risk | Approval |
|---|---|---|---|---|---|---|---|
| T-1 | Banner ads run with the same rights as the site: the frame uses `srcDoc` without `sandbox` | `components/AdsterraAd.tsx` | An ad script could read or change the page | Test a sandbox that still shows ads | Medium | Medium: ads may stop earning | Decision |
| T-2 | The script policy does not limit scripts | `next.config.ts` | Less protection against injected code | Start with a report-only policy; never block ads or analytics unannounced | Low | Low in report-only mode | Batch |
| T-3 | Popunder comments say 30 seconds and 3 minutes; the code uses 10 seconds and 1 minute | `components/AdsterraPopunder.tsx` | It is unclear which is intended. More frequent interruptions | Tell us which values you want | Medium | Low | Decision |
| T-4 | Seven unused code files, one unused function (`getHeaderImage`) and three stray files (`xx.txt`, `metadata.json`, `tsconfig.tsbuildinfo`) | See plan, batch 6 | Harder maintenance. `ContentLocker` also holds an ad key | Delete after a reference check | Low | Low | Batch |
| T-5 | About 54 MB of the 79 MB in `public` is unused, mostly pictures of removed articles 9 to 11 | `public/img` | Larger project and deployment | Delete after a reference check | Low | Low | Decision (deletes pictures) |
| T-6 | The README is empty and the package is still called "ai-studio-applet" | `README.md`, `package.json` | A new developer has no starting point | Write setup and publishing steps | Low | Low | Batch |

The package check found 2 moderate problems, both in linting tools that are not part of the website. Security headers are correct locally. The live site has only one of the six.

## 6. Findings: analytics and measurement

**Working:** in a test where no data left this computer, the local version prepared exactly one GA4 page view per page, including pages opened by clicking links. The Tag Manager container contains the same GA4 property, so the Phase 1 suspicion that GA4 receives nothing is not confirmed.

| ID | Problem and evidence | Affected | Impact | Solution | Priority | Risk | Approval |
|---|---|---|---|---|---|---|---|
| M-1 | Every filter change counts as a new page view | Browse, blog and search pages, picker | Page views look higher than they are | Keep it, but know it; or change the GA4 setting | Low | Low | Decision |
| M-2 | Searches are probably not recorded: the term is in the path (`/search/dune`), and GA4 looks for it after a "?" | `/search/*` | You cannot see what visitors look for | Send a search event | Medium | Low | Decision |
| M-3 | No events for watchlist, trailer, picker result or Watch Now | Buttons on title pages and picker | No view of what search visitors do | Add a few events | Low | Low | Decision |
| M-4 | Search Console data is unavailable to me | Account | Indexing cannot be judged | Export the pages and performance reports before deployment | High | None | Decision |
| M-5 | Analytics starts without asking for consent | `app/layout.tsx` | A legal question | Ask a legal adviser (open decision 6) | Open | – | Decision |

**Useful numbers for organic search:** indexed pages and the reasons for exclusion, clicks and impressions by page type, brand searches ("cinejoy") against other searches, Core Web Vitals from real visitors, and visits from Google that lead to a second page.

## 7. Content for owner review

No text was changed during the audit. **Later update:** all articles and lists were rewritten on December 25, 2026, at the owner's request. That handled C-2 to C-7, C-10 and C-11, and removed the unconfirmed entry in C-9. C-1, C-8 and the decision about the page in C-9 are still open.

| ID | Concern | Evidence | Priority |
|---|---|---|---|
| C-1 | Little original text on title, person and theme pages | Overviews, biographies and reviews come from TMDB. Google's spam rules name "content feeds from other sites" without a "unique benefit". This is a risk, not a proven penalty | High |
| C-2 | Two articles about the same film | Both Odyssey articles aim at the same search: "Nolan's Epic IMAX Film Explained" and "Nolan's IMAX 70mm Epic Explained" | High |
| C-3 | Outdated articles | *Disclosure Day*, *The Odyssey* and *Dune: Part Three* are described as upcoming, but their stated release dates (June 12, July 17 and December 18, 2026) have passed | High |
| C-4 | "Review" in the title of articles that are not reviews | *Backrooms* and *Obsession* cover origin, box office and other critics | Medium |
| C-5 | Figures without sources | 7 of 8 articles have no outside links. Several give money figures, such as $148M in *Obsession* | High |
| C-6 | No links inside the text | None of the 8 articles or 8 lists links to our own pages in its text; related cards do exist | Medium |
| C-7 | Unclear author | "Marcus Reynolds" on 7 articles, without a profile. Please confirm this is a real author | High |
| C-8 | "Best" lists that include almost everything | Brad Pitt has 67 entries and Will Ferrell 60, with about 16 words each | Medium |
| C-9 | Nick Reiner list | Two entries under the title "Every Credit Listed", one unconfirmed. Open decision 3 | High |
| C-10 | Reading times are too long | 968 words are shown as "8 min read"; about 4 to 5 is usual | Low |
| C-11 | Broken heading order in two articles (H2 to H4) | *Euphoria*, *Disclosure Day* | Low |

"Watch Now" (open decision 1) also affects search: it is the main button on every title page, and I cannot tell whether the linked streams are licensed.
