# Phase 3 Implementation Plan

December 25, 2026. Written after auditing the code and before any edit. Branch: `phase-2-preview` (nothing is committed or pushed in this phase without approval).

## What the audit found

| Finding | Plan |
|---|---|
| No Cinejoy logo in the project | One `Logo` component shows the name as plain text until the file arrives. The owner is asked for the file |
| Every screen has its own colors, headings, cards and dialogs | Shared design tokens and components in `components/ui` and `components/cards` |
| Movie, TV and person pages are large client components (500 to 960 lines) | Server components, with small client parts only for buttons, dialogs and filters |
| Two different browsing screens, filters not in the address | One title browser for movies, TV, genres, themes, discover and search; filters live in the URL |
| Browsing pages send no titles in the HTML | First page of results is rendered on the server, so links are crawlable and no extra request is needed |
| Lists and articles sit in two files of about 1,270 lines, with old styling inside the text | One file per list and per article in `content/`, with clean HTML. The wording must stay identical, checked by a script |
| One person can have several addresses, each claiming to be the original | All links and canonical URLs point to one address per person; other addresses keep working |
| The picker has no back button and no TV option | New picker with optional questions, back, restart, reasons and TV shows |

## Kept unchanged

- Server-only TMDB access, the allow-listed API, retries, real 404s, caching times and security headers.
- Browser storage keys, so existing watchlists survive.
- All public addresses, `flixtor.plus` as the canonical domain, and the sitemap.
- Watch Now behavior, ad positions and the popunder, analytics, and the disabled contact form. These wait for the owner's decisions and are each kept in one place.
- The Nick Reiner list: not removed and not promoted. It carries an "under review" note.

## Order

1. Content files and shared logic
2. Design system
3. Header, search, footer
4. Homepage
5. Browsing pages
6. Movie, TV and person pages
7. Collections and Movies Like
8. Search and picker
9. Watchlist, blog, articles, contact and legal pages
10. Polish, tests and reports

No new dependencies are planned.
