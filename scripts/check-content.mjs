// Checks the files in /content without the internet: missing pictures, wrong
// dates, duplicates and files that were not added to index.ts.
// Run it with: pnpm check:content
import { existsSync, readdirSync } from 'node:fs';
import { allArticles } from '../content/articles/index.ts';
import { ARTICLE_CATEGORIES, LIST_CATEGORIES } from '../content/categories.ts';
import { allLists } from '../content/lists/index.ts';

const problems = [];
const STATUSES = [undefined, 'published', 'review', 'draft'];

function check(kind, entries, categories) {
  const files = readdirSync(new URL(`../content/${kind}/`, import.meta.url))
    .filter((name) => name.endsWith('.ts') && name !== 'index.ts').map((name) => name.slice(0, -3));
  const slugs = entries.map(({ slug }) => slug);
  for (const file of files) if (!slugs.includes(file)) problems.push(`content/${kind}/${file}.ts: not added to index.ts, or its slug differs from the file name`);
  for (const slug of new Set(slugs)) if (slugs.filter((entry) => entry === slug).length > 1) problems.push(`${kind}/${slug}: this slug is used twice`);

  for (const entry of entries) {
    const say = (text) => problems.push(`${kind}/${entry.slug}: ${text}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(entry.slug)) say('the slug may only have small letters, numbers and single hyphens');
    if (!Object.hasOwn(categories, entry.category)) say(`unknown category "${entry.category}"`);
    if (!STATUSES.includes(entry.status)) say(`unknown status "${entry.status}"`);
    if (!entry.keywords.length) say('has no tags (keywords)');
    const html = [entry.content, entry.introduction, entry.conclusion].filter(Boolean).join('');
    const pictures = [entry.coverImage, ...[...html.matchAll(/<img[^>]*\bsrc="(\/[^"]+)"/g)].map((match) => match[1])];
    for (const picture of pictures) if (!existsSync(new URL(`../public${picture}`, import.meta.url))) say(`picture not found: public${picture}`);
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="[^"]+"/.test(tag)) say(`a picture has no alt text: ${tag}`);
    if (/<h1\b/.test(html)) say('use <h2> for headings: the page already has its own <h1>');
  }
}

check('lists', allLists, LIST_CATEGORIES);
check('articles', allArticles, ARTICLE_CATEGORIES);

for (const list of allLists) {
  const keys = list.movies.map((item) => `${item.type || 'movie'} ${item.id}`);
  for (const key of new Set(keys)) if (keys.filter((entry) => entry === key).length > 1) problems.push(`lists/${list.slug}: ${key} is listed twice`);
  for (const item of list.movies) if (!item.note.trim()) problems.push(`lists/${list.slug}: "${item.title}" has no note`);
  const basis = list.movies.filter((item) => item.basis).length;
  if (list.category === 'movies-like' && basis !== 1) problems.push(`lists/${list.slug}: a "movies-like" list needs exactly one film marked "basis: true"`);
}
for (const article of allArticles) {
  if (!/^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(article.date) || Number.isNaN(Date.parse(`${article.date} UTC`))) problems.push(`articles/${article.slug}: write the date as "June 28, 2026", not "${article.date}"`);
}

for (const problem of problems) console.log(`PROBLEM  ${problem}`);
console.log(problems.length ? `\n${problems.length} problem(s) found.` : `No problems found in ${allLists.length} lists and ${allArticles.length} articles.`);
process.exitCode = problems.length ? 1 : 0;
