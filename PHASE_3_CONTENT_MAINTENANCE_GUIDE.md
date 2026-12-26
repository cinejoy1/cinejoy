# Cinejoy content guide

Written for: whoever adds or edits lists and articles on Cinejoy. No programming experience is needed, only a text editor and care with quotes and commas.

All texts are files in the `content` folder:

| What | Where |
| --- | --- |
| Collections (lists), including "Movies Like" | `content/lists/` |
| Articles | `content/articles/` |
| Categories | `content/categories.ts` |
| Pictures of lists | `public/img/lists/` |
| Pictures of articles | `public/img/articles/` |

The pages build themselves from these files. The cover card, the page, the search box, the sitemap and the "related" sections all update together.

## Rules that apply everywhere

- Text goes between straight single quotes: `'like this'`. An apostrophe inside needs a backslash: `'Ocean\'s Eleven'`.
- Long texts with HTML go between backticks (`` ` ``). Apostrophes are fine there.
- Every line of fields ends with a comma.
- The file name and the `slug` must be the same. The slug is the address: `movies-like-inception` becomes `/list/movies-like-inception`. Do not change a slug after publishing, because old links would stop working.
- Only write what you can support. Leave out quotes, box office figures and release dates you have not checked.

## Check before publishing

Run these in the project folder:

```
pnpm check:content     finds missing pictures, wrong dates, duplicates and forgotten files
pnpm check:lists       compares every list entry with TMDB (needs the TMDB key)
pnpm dev               shows the site at http://localhost:3000
```

To check only one list, add its name: `pnpm check:lists movies-like-dune`.

## Content status

Lists and articles can have a line such as `status: 'draft',` under `category`.

| Status | Meaning |
| --- | --- |
| no line, or `'published'` | Normal |
| `'review'` | The page stays online with a note, but no other page promotes it |
| `'draft'` | Not on the site at all |

---

## 1. Add a new list

1. Copy an existing file in `content/lists/`, for example `brad-pitt-movies-tv-shows.ts`, and give the copy the new address as its name.
2. Save the cover picture in a new folder, such as `public/img/lists/9/`. Use a wide picture (1200 × 675 pixels or larger) in WebP format, ideally below 200 KB.
3. Change every field:

```ts
import type { MovieList } from '../types.ts';

export default {
  slug: 'best-heist-movies',
  category: 'best',
  title: 'The Best Heist Movies',
  metaTitle: 'Best Heist Movies: 15 Clever Robberies to Watch',
  metaDescription: 'About 150 characters that say what is in the list.',
  keywords: ['heist movies', 'Ocean\'s Eleven', 'Heat'],
  coverImage: '/img/lists/9/heist-movies.webp',
  shortDescription: 'One or two sentences for the card and the top of the page.',
  introduction: `
<p>Why this list exists and how the films were chosen.</p>
`,
  conclusion: `
<h2>Where to start</h2>
<p>A short closing text.</p>
`,
  movies: [
    { id: 161, title: 'Ocean\'s Eleven (2001)', note: 'One or two sentences about this film.' },
    { id: 71446, type: 'tv', title: 'Money Heist (2017)', note: 'TV shows need type: \'tv\'.' },
  ],
} satisfies MovieList;
```

4. Find each `id` on themoviedb.org. It is the number in the address: `themoviedb.org/movie/161-ocean-s-eleven` has id `161`.
5. The order of `movies` is the ranking on the page.
6. For a list about one person, add `personId:` with the person's TMDB number. The check then confirms that TMDB credits them for every title.
7. Open `content/lists/index.ts` and add two lines, one at the top and one in the list:

```ts
import bestHeistMovies from './best-heist-movies.ts';
...
  bestHeistMovies,
```

8. Run `pnpm check:content` and `pnpm check:lists best-heist-movies`.

## 2. Edit an existing list

1. Open its file in `content/lists/`.
2. To add a title, add a line in `movies`. To remove one, delete its line. To change the ranking, move lines.
3. If the title of the page names a number ("20 Movies Like Dune"), change that number too, in `title` and `metaTitle`. The check reports a wrong number.
4. Do not change the `slug`.
5. Run both checks.

If TMDB does not credit a person for a title that you have confirmed elsewhere, add `uncredited: 'the reason'` to that entry. The check then accepts it and the reason stays on record.

## 3. Publish an article

1. Copy an existing file in `content/articles/` and rename it to the new address.
2. Save the pictures in a new folder in `public/img/articles/`.
3. Fill in the fields:

| Field | What to write |
| --- | --- |
| `slug` | The address, same as the file name |
| `category` | A key from `content/categories.ts`, such as `'movie-guides'` |
| `title` | The headline |
| `seoTitle`, `seoDescription` | Optional title and description for search engines |
| `excerpt` | One or two sentences for the card |
| `coverImage` | Such as `'/img/articles/12/cover.webp'` |
| `author` | The real author, or `'Cinejoy'` for a text by the site itself |
| `date` | Exactly like `'June 28, 2026'` |
| `keywords` | The tags |
| `readTime` | Such as `'8 min read'` |
| `related` | Optional: TMDB number of the movie the article is about |
| `content` | The text, in simple HTML |

4. Write the text with these building blocks:

```html
<p class="lead">First paragraph, slightly larger.</p>
<h2>Section heading</h2>
<p>Text with <strong>bold</strong> and <a href="/movies">a link</a>.</p>
<div class="media"><img src="/img/articles/12/scene.webp" alt="What the picture shows"><p class="caption">Caption</p></div>
<div class="callout"><h3>Box title</h3><p>Facts in a box.</p></div>
<blockquote><p>A quote with a known source.</p></blockquote>
```

- Use `<h2>` for sections. With four or more, the page shows a table of contents by itself. Never use `<h1>`.
- Every picture needs `alt` text.
- `[AD]` on its own line marks the place of the advertisement. Leave it out for an article without one.

5. Add the article to `content/articles/index.ts`, in the same way as a list. The order there does not matter: the newest date comes first.
6. Run `pnpm check:content`.

## 4. Edit an existing article

1. Open its file in `content/articles/`.
2. Change the text between the backticks. Keep each opening tag with its closing tag (`<p>` … `</p>`).
3. Keep the original `date` for small corrections. Change it only when the article is truly new again.
4. Do not change the `slug`.
5. Run `pnpm check:content`.

## 5. Add a "Movies Like" page

This is a list with two special points:

1. Set `category: 'movies-like'` and name the file `movies-like-…`.
2. Put the original film first and mark it with `basis: true`. It is shown at the top, without a number, and is not counted.

```ts
  title: '12 Movies Like Inception',
  category: 'movies-like',
  movies: [
    { id: 27205, title: 'Inception (2010)', basis: true, note: 'What makes the original special.' },
    { id: 11324, title: 'Shutter Island (2010)', note: 'Why someone who liked Inception will like this one too.' },
  ],
```

In every `note`, say what the film has in common with the original: the theme, the mood, the director or the kind of story. The page also links to related collections by itself, using shared titles, the category and the tags.

Follow all other steps of part 1.

## 6. Add or change categories and tags

**Categories** are in `content/categories.ts`. To add one, add a line and use its key in the files:

```ts
export const ARTICLE_CATEGORIES = {
  'movie-guides': { name: 'Movie Guides' },
  interviews: { name: 'Interviews' },
} as const;
```

- To rename a category, change only its `name`. The key on the left is part of addresses.
- A category without content is not shown.
- List categories also have a `description`, shown on the Collections page.

**Tags** are the words in `keywords`. There is no separate list of tags: a new word is a new tag.

- Write a tag the same way everywhere (`'Christopher Nolan'`, not also `'Nolan'`).
- A tag used by two or more articles appears on the Blog page.
- Shared tags decide which articles and lists are shown as related.
- A tag that is exactly the name of a movie or show puts the article on that title's page.

---

## Putting changes online

Saving a file does not change the live website. The change goes online when it is committed, pushed to GitHub and deployed on Vercel. A mistake in a file, such as a missing comma or a missing field, stops the build with a message, and the live website stays as it was.
