import TmdbImage from '@/components/ui/TmdbImage';
import TitleCard from '@/components/cards/TitleCard';
import Filmography, { type FilmEntry } from '@/components/person/Filmography';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Rail, { RAIL_POSTER } from '@/components/ui/Rail';
import ReadMore from '@/components/ui/ReadMore';
import SectionHeading from '@/components/ui/SectionHeading';
import { formatDate, yearOf } from '@/lib/format';
import { genreNames } from '@/lib/genres';
import { tmdbImage } from '@/lib/images';
import { PERSON_ROLES, ROLE_NAMES, roleOf, type PersonRole } from '@/lib/person-roles';
import type { Credit, PersonDetails } from '@/lib/server/people';
import type { MediaType } from '@/lib/tmdb-types';

const DEPARTMENTS: Record<string, PersonRole> = {
  Acting: 'actor', Directing: 'director', Writing: 'writer', Production: 'producer', Sound: 'sound', Camera: 'camera', Editing: 'editor',
};

function ageOn(birthday: string, end: string | null): number {
  const [from, to] = [new Date(birthday), end ? new Date(end) : new Date()];
  const before = to.getUTCMonth() < from.getUTCMonth() || (to.getUTCMonth() === from.getUTCMonth() && to.getUTCDate() < from.getUTCDate());
  return to.getUTCFullYear() - from.getUTCFullYear() - (before ? 1 : 0);
}

/** One entry per title and role, with every character or job on it. */
function toEntries(credits: Credit[]): FilmEntry[] {
  const entries = new Map<string, FilmEntry>();
  for (const credit of credits) {
    const role = roleOf(credit);
    if (!role) continue;
    const type = credit.media_type as MediaType;
    const key = `${role}-${type}-${credit.id}`;
    const part = credit.character || credit.job || '';
    const known = entries.get(key);
    if (known) {
      if (part && !known.parts.includes(part)) known.parts.push(part);
      continue;
    }
    entries.set(key, {
      key, role, type, id: credit.id, title: credit.title, year: yearOf(credit.release_date), date: credit.release_date || '',
      poster: credit.poster_path, rating: credit.vote_average, votes: credit.vote_count || 0, parts: part ? [part] : [], genres: genreNames(type, credit.genre_ids),
    });
  }
  return [...entries.values()];
}

/** Titles of the person's main work with the most votes. Talk shows and appearances as oneself are left out. */
function knownFor(credits: Credit[], role: PersonRole): Credit[] {
  const seen = new Set<string>();
  return credits
    .filter((credit) => roleOf(credit) === role && !/\bself\b|himself|herself/i.test(credit.character || '') && !credit.genre_ids?.includes(10767))
    .sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))
    .filter(({ id, media_type }) => !seen.has(`${media_type}-${id}`) && seen.add(`${media_type}-${id}`))
    .slice(0, 10);
}

export default function PersonPage({ person, movies, shows, role }: { person: PersonDetails; movies: Credit[]; shows: Credit[]; role: PersonRole }) {
  const credits = [...movies, ...shows];
  const entries = toEntries(credits);
  const roles = PERSON_ROLES.filter((entry) => entries.some((credit) => credit.role === entry));
  const top = knownFor(credits, DEPARTMENTS[person.known_for_department] || role);
  const count = (type: MediaType) => new Set(entries.filter((entry) => entry.type === type).map(({ id }) => id)).size;

  const facts = [
    ['Known for', person.known_for_department],
    ['Born', person.birthday && `${formatDate(person.birthday, 'long')}${person.deathday ? '' : ` (age ${ageOn(person.birthday, null)})`}`],
    ['Place of birth', person.place_of_birth],
    ['Died', person.deathday && `${formatDate(person.deathday, 'long')}${person.birthday ? ` (age ${ageOn(person.birthday, person.deathday)})` : ''}`],
    ['Credits', [count('movie') && `${count('movie')} movies`, count('tv') && `${count('tv')} TV shows`].filter(Boolean).join(', ')],
    ['Also known as', person.also_known_as?.slice(0, 4).join(', ')],
  ].filter(([, value]) => value);
  const links = [
    { href: person.imdb_id && `https://www.imdb.com/name/${person.imdb_id}`, label: 'IMDb' },
    { href: /^https?:\/\//.test(person.homepage || '') && person.homepage, label: 'Official website' },
  ].filter((link): link is { href: string; label: string } => Boolean(link.href));

  return (
    <article className="wrap pt-6 md:pt-9">
      <Breadcrumbs items={[{ label: 'People' }, { label: person.name }]} />
      <header className="grid grid-cols-[7.5rem_1fr] gap-x-5 gap-y-6 pt-2 pb-4 md:grid-cols-[16rem_1fr] md:gap-x-10">
        <div className="relative aspect-[4/5] self-start overflow-hidden rounded-art bg-card ring-1 ring-white/10 md:row-span-2">
          {person.profile_path
            ? <TmdbImage src={tmdbImage(person.profile_path, 'w500')} alt={person.name} fill priority sizes="(max-width: 768px) 120px, 256px" className="object-cover object-top" />
            : <span className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-mute">No photo</span>}
        </div>
        <div className="self-end md:self-start">
          <p className="font-semibold text-lime">{ROLE_NAMES[role]}</p>
          <h1 className="display mt-1.5 text-[1.875rem] break-words md:text-5xl lg:text-[3.5rem]">{person.name}</h1>
          {links.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
              {links.map(({ href, label }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="py-1 text-soft underline decoration-line underline-offset-4 hover:text-lime">{label}</a>)}
            </p>
          )}
        </div>
        <div className="max-md:col-span-2">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line/70 py-5 text-[0.9375rem] lg:grid-cols-3">
            {facts.map(([label, value]) => <div key={label}><dt className="text-sm text-mute">{label}</dt><dd className="mt-0.5 break-words">{value}</dd></div>)}
          </dl>
          <div className="mt-5 max-w-3xl">
            <h2 className="sr-only">Biography</h2>
            {person.biography
              ? <ReadMore text={person.biography} className="leading-relaxed text-white/85" />
              : <p className="text-soft">TMDB has no biography for {person.name} yet.</p>}
          </div>
        </div>
      </header>

      {top.length > 3 && (
        <section aria-labelledby="known-for" className="section">
          <SectionHeading id="known-for" title="Known for" />
          <Rail label="Known for">
            {top.map((credit) => <li key={`${credit.media_type}-${credit.id}`} className={RAIL_POSTER}><TitleCard item={credit} showType sizes="184px" /></li>)}
          </Rail>
        </section>
      )}

      {entries.length > 0 && (
        <section aria-labelledby="filmography" className="section border-t border-line/70">
          <SectionHeading id="filmography" title="Filmography" />
          <Filmography entries={entries} roles={roles} start={roles.includes(role) ? role : roles[0]} />
        </section>
      )}
    </article>
  );
}
