// Compares every entry in content/lists with TMDB and reports what does not match.
// Run it after editing a list:  pnpm check:lists   (or: pnpm check:lists brad-pitt)
//
// It checks that the id exists, that title and year agree, that a "Movies like"
// title has the right number, and, for lists about a person, that TMDB credits them.
import { existsSync } from 'node:fs';
import { allLists } from '../content/lists/index.ts';

if (!process.env.TMDB_API_KEY && existsSync('.env.local')) process.loadEnvFile('.env.local');
const key = process.env.TMDB_API_KEY;
if (!key) {
  console.error('TMDB_API_KEY is not set. Add it to .env.local (see .env.example).');
  process.exit(2);
}

async function tmdb(path) {
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  const headers = {};
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  else url.searchParams.set('api_key', key);
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) }).catch(() => null);
    if (res?.ok) return res.json();
    if (res?.status === 404) return null;
    if (attempt === 4) throw new Error(`TMDB did not answer (${res?.status ?? 'no response'}): ${path}`);
    await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
  }
}

const plain = (text = '') =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&amp;|&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();

/** "Title (2010)" -> title and year */
function expected(label) {
  const year = /\((\d{4})[^)]*\)\s*$/.exec(label)?.[1];
  return { title: label.replace(/\s*\((\d{4}|TV)[^)]*\)\s*$/, ''), year: year && Number(year) };
}

async function checkEntry(entry, credits) {
  const type = entry.type || 'movie';
  const wanted = expected(entry.title);
  if (!wanted.title) return ['the title is empty'];
  const found = await tmdb(`${type}/${entry.id}`);
  if (!found) return [`TMDB has no ${type} with id ${entry.id}`];

  const problems = [];
  const names = [found.title, found.name, found.original_title, found.original_name].filter(Boolean).map(plain);
  const title = plain(wanted.title);
  let matches = names.some((name) => name === title || title.endsWith(` ${name}`) || title.startsWith(`${name} `));
  if (!matches) {
    // TMDB's main title is not always the best known one: accept its alternative titles too.
    const other = await tmdb(`${type}/${entry.id}/alternative_titles`);
    matches = (other?.titles || other?.results || []).some((item) => plain(item.title) === title);
  }
  if (!matches) {
    problems.push(`id ${entry.id} is "${found.title || found.name}"`);
  }
  // Films may open a year or two apart in different countries. TV years describe the appearance.
  const year = Number((found.release_date || '').slice(0, 4));
  if (type === 'movie' && wanted.year && year && Math.abs(year - wanted.year) > 2) {
    problems.push(`id ${entry.id} is the ${year} film, the list says ${wanted.year}`);
  }
  if (credits && !entry.uncredited && !credits.has(`${type}-${entry.id}`)) {
    problems.push(`TMDB does not credit this person in ${type} ${entry.id}`);
  }
  return problems;
}

const only = process.argv[2];
const lists = allLists.filter((list) => !only || list.slug.includes(only));
if (!lists.length) {
  console.error(`No list matches "${only}".`);
  process.exit(2);
}

let total = 0;
for (const list of lists) {
  let credits = null;
  if (list.personId) {
    const data = await tmdb(`person/${list.personId}/combined_credits`);
    credits = new Set([...(data?.cast || []), ...(data?.crew || [])].map((item) => `${item.media_type}-${item.id}`));
  }
  const problems = [];
  for (let start = 0; start < list.movies.length; start += 15) {
    const batch = list.movies.slice(start, start + 15);
    const results = await Promise.all(batch.map((entry) => checkEntry(entry, credits)));
    results.forEach((found, index) => {
      for (const problem of found) problems.push(`#${start + index + 1} "${expected(batch[index].title).title}": ${problem}`);
    });
  }

  const keys = list.movies.map((entry) => `${entry.type || 'movie'}-${entry.id}`);
  for (const repeated of new Set(keys.filter((value, index) => keys.indexOf(value) !== index))) {
    problems.push(`${repeated} is listed twice`);
  }
  const promised = Number(/^(\d+) /.exec(list.title)?.[1]);
  const counted = list.movies.filter((entry) => !entry.basis).length;
  if (promised && promised !== counted) problems.push(`the title promises ${promised} titles, the list has ${counted}`);

  total += problems.length;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${list.slug} (${list.movies.length} entries)`);
  for (const problem of problems) console.log(`     ${problem}`);
  for (const entry of list.movies.filter((item) => item.uncredited)) {
    console.log(`     note: "${expected(entry.title).title}" is not in the TMDB credits. ${entry.uncredited}`);
  }
}
console.log(total ? `\n${total} problem(s) found.` : '\nEvery entry matches TMDB.');
process.exitCode = total ? 1 : 0;
