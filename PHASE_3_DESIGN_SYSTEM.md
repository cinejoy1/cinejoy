# Cinejoy design system

Written for: designers and developers who change or extend the Cinejoy website.

The site is a dark cinema with one bright signal. Posters and film stills bring the color. The interface stays black and quiet, and lime marks what matters: the main action, the active state, the rating star and small labels.

Source of truth: `app/globals.css` (tokens and shared styles) and `components/` (components). Change a value there and the whole site follows.

## 1. Colors

| Token | Value | Use |
| --- | --- | --- |
| `ink` | `#050505` | Page background, text on lime |
| `deep` | `#0B0D0A` | Footer, alternate bands |
| `card` | `#111410` | Cards, inputs, panels |
| `raised` | `#171B14` | Hover, menus, placeholders |
| `line` | `#252A20` | Borders and dividers |
| `lime` | `#C6FC16` | Brand accent |
| `lime-hi` | `#D8FF52` | Accent on hover |
| white | `#FFFFFF` | Titles and main text |
| `soft` | `#A5A5A5` | Secondary text |
| `mute` | `#8C8C8C` | Least important text |
| `warn` | `#FFB454` | Warnings and errors |

One value differs from the brief: `#777777` was too dark to read comfortably on cards, so the quietest text uses `#8C8C8C`.

These values are provisional until the owner's logo is available. If its green differs, change `--color-lime` and `--color-lime-hi`.

**Rules for lime**

- One solid lime button per view: the main action.
- Lime text only for links, active items, category labels and list numbers.
- Text on lime is always `ink`, never white.
- One large lime surface on the whole site: the Movie Picker banner on the homepage.
- No glow, no neon shadows and no lime gradients.

## 2. Typography

| Role | Font | Settings |
| --- | --- | --- |
| Titles | Archivo (`display` class) | Weight 750, width 112 %, tight spacing |
| Text | Instrument Sans | Weights 400 to 700 |

Both fonts are served from our own domain by Next.js, so no request goes to Google when a page opens.

| Element | Phone | Desktop |
| --- | --- | --- |
| Hero title | 38 px | 60 px |
| Page title (H1) | 32 px | 48 px |
| Section title (H2) | 22 px | 28 px |
| Card title | 15 px | 15 px |
| Body text | 16 px | 16 to 17 px |
| Article text | 17 px | 17 px, line height 1.75 |
| Smallest text | 12 px | 12 px (bottom bar, badges) |

If you change the title font or its width, also adjust `Title Fallback` in `app/globals.css`. It keeps titles from wrapping differently while the font loads.

Titles use normal capitalization. No uppercase labels with wide spacing.

## 3. Spacing, shape and width

- Content width: `wrap`, at most 1360 px, with 16 to 40 px at the sides.
- Space between sections: `section`, 32 px on phones up to 56 px on large screens.
- Gap between posters: 14 px on phones, 18 px on desktop.
- Corners: buttons and inputs 8 px (`rounded-ctl`), pictures 10 px (`rounded-art`), panels and dialogs 14 px (`rounded-box`). Chips are fully round.
- Shadows only on elements that float above others.

## 4. Breakpoints

| Name | From | What changes |
| --- | --- | --- |
| base | 0 | Two posters per row, bottom bar, filters behind a button |
| `xs` | 416 px | Picker answers in two columns |
| `sm` | 640 px | Wider poster rows, forms in two columns |
| `md` | 768 px | Filters always visible, larger titles |
| `lg` | 1024 px | Full menu in the header, side column on detail pages, bottom bar hidden |
| `xl` | 1280 px | Wider search box in the header |

Poster grids choose their number of columns by the available width, not by breakpoint.

## 5. Components

**Basic** (`components/ui/`)

| Component | Purpose |
| --- | --- |
| `Button`, `ButtonLink` | Styles: `primary`, `secondary`, `glass` (on pictures), `ghost`, `dark` (on lime). Sizes: `sm` 36 px, `md` 44 px, `lg` 52 px, `icon` 44 px |
| `Chip`, `ChipLink` | Genres, themes, tabs, filters |
| `Rating` | TMDB average with star. Shows "Not rated" when nobody voted |
| `PageHeader`, `SectionHeading`, `Breadcrumbs` | Page and section titles |
| `Rail` | Row that scrolls sideways, with arrows for a mouse. `ordered` for rankings |
| `Modal` | Dialog. Escape closes it and the focus returns to the button |
| `EmptyState`, `Skeleton`, `CardGridSkeleton` | Empty and loading states |
| `ReadMore`, `CopyButton` | Long texts, copying |

**Cards** (`components/cards/`): `TitleCard` (movies and TV), `RankedCard` (a `TitleCard` with a large top 10 number), `PersonCard`, `CollectionCard`, `ArticleCard`, `SaveButton` (watchlist), `FavoriteButton`. Use `TmdbImage` for TMDB pictures (it skips Vercel image resizing), and `prefetch={false}` on links inside grids and rows.

**Site frame** (`components/layout/`): `SiteHeader` with the phone bar, `MobileMenu`, `SiteFooter`, `InfoPage` (legal and About pages), and `StartWhenLoaded`, which avoids a React bug on slow connections and must stay around the whole page. The menu items are in `lib/nav.ts`.

**Features**

| Folder | Contents |
| --- | --- |
| `components/home/` | Hero, genre tiles, picker banner, questions and answers |
| `components/browse/` | Filter bar, results, and `TitleBrowser`, which joins them |
| `components/title/` | Movie and TV page, trailer, pictures, seasons, reviews, Where to Watch |
| `components/person/` | Person page and filmography |
| `components/content/` | List entries, article text, blog filters |
| `components/search/`, `picker/`, `library/`, `contact/` | One feature each |
| `components/ads/AdSlot.tsx` | The only place that decides how a banner looks |
| `components/brand/Logo.tsx` | The only place that shows the logo |

## 6. Rules for new work

1. Use the tokens (`bg-card`, `text-soft`). Do not write color codes in components.
2. Look for an existing component first.
3. Labels say what happens: "Add to watchlist", not only an icon. An icon alone needs an `aria-label`.
4. Touch targets are at least 44 px high. Small chips are 36 px with space around them.
5. Every list of data has four states: loading, empty, error with "Try again", and filled.
6. Reserve space for pictures and ads, so the page does not move while loading.
7. Never show a number that is not in the data. Ratings always say that they come from TMDB.
8. One `<h1>` per page. The page frame already contains `<main>`.
9. Animation is short and only answers an action. The system setting "reduce motion" switches it off.
10. Prefer server components. Add `'use client'` only for real interaction. Do not import `lib/content.ts` into a client component, because that would send every article to the browser.
11. Page addresses keep state (filters, search, picker steps), so Back, reload and sharing work.

## 7. Logo

Installed on December 26, 2026. The owner's original files are in `design/brand/` (not sent to visitors): `logo.png` is the face alone, `cover.png` is the face with the name. Everything below was made from them.

| File | Use |
|---|---|
| `public/brand/cinejoy-logo.webp` | Header and footer, through `components/brand/Logo.tsx` |
| `public/favicon.ico`, `public/brand/favicon-96.png` | Browser tab. The three rays are left out, so the face stays readable |
| `public/brand/favicon-192.png` | Larger icon for browsers and Android |
| `public/brand/apple-touch-icon.png` | iPhone and iPad home screen, 180 × 180 on black |
| `public/brand/cinejoy-mark-512.png` | Logo in the structured data for search engines |
| `public/brand/og-image.jpg` | Sharing picture, 1200 × 630, for pages without their own picture |

If one of these pictures changes later, give the file a new name. Browsers and social networks keep the old copy for a long time.
