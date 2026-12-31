import TmdbImage from '@/components/ui/TmdbImage';
import { Play } from 'lucide-react';
import AdBanner from '@/components/ads/AdBanner';
import NativeBanner from '@/components/ads/NativeBanner';
import ArticleCard from '@/components/cards/ArticleCard';
import CollectionCard from '@/components/cards/CollectionCard';
import PersonRail from '@/components/cards/PersonRail';
import TitleRail from '@/components/cards/TitleRail';
import PictureButton from '@/components/title/PictureButton';
import PictureRail from '@/components/title/PictureRail';
import Reviews from '@/components/title/Reviews';
import Seasons from '@/components/title/Seasons';
import TitleActions from '@/components/title/TitleActions';
import TrailerButton from '@/components/title/TrailerButton';
import WhereToWatch from '@/components/title/WhereToWatch';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { buttonClass } from '@/components/ui/Button';
import { ChipLink } from '@/components/ui/Chip';
import Rating from '@/components/ui/Rating';
import ReadMore from '@/components/ui/ReadMore';
import SectionHeading from '@/components/ui/SectionHeading';
import { articlesWithTitle, listsWithTitle } from '@/lib/content';
import { formatDate, formatRuntime, pickTrailer, yearOf } from '@/lib/format';
import { tmdbImage } from '@/lib/images';
import { keywordHref, personHref, slugText } from '@/lib/links';
import { railTitles } from '@/lib/rail-titles';
import { toSavedTitle } from '@/lib/saved-titles';
import type { Crew, Movie, TitleDetails, TVShow } from '@/lib/tmdb-types';
import { getWatchOffers, watchNowHref } from '@/lib/watch';

type Props =
  | { type: 'movie'; details: TitleDetails<Movie> }
  | { type: 'tv'; details: TitleDetails<TVShow> };

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });

function languageName(code?: string): string {
  if (!code) return '';
  if (code === 'cn') return 'Cantonese'; // TMDB's own code
  try {
    return languageNames.of(code) || '';
  } catch {
    return '';
  }
}

/** People in the facts panel, each linked to their page. */
function People({ people, max = 4 }: { people: { id: number; name: string; job?: string; known_for_department?: string }[]; max?: number }) {
  const unique = people.filter((person, index) => people.findIndex(({ id }) => id === person.id) === index).slice(0, max);
  return unique.map((person, index) => (
    <span key={person.id}>
      {index > 0 && ', '}
      <a href={personHref(person)} className="underline decoration-line underline-offset-4 hover:text-lime hover:decoration-lime">{person.name}</a>
    </span>
  ));
}

const withJob = (crew: Crew[], ...jobs: string[]) => crew.filter(({ job }) => jobs.includes(job));

/** What differs between a movie and a TV show, brought into one shape. */
function read(props: Props) {
  const { crew } = props.details;
  const directors = withJob(crew, 'Director');
  const writers = withJob(crew, 'Writer', 'Screenplay', 'Story', 'Novel');
  if (props.type === 'movie') {
    const movie = props.details.item;
    return {
      name: movie.title, original: movie.original_title, date: movie.release_date, seasons: [],
      line: [yearOf(movie.release_date), formatRuntime(movie.runtime), movie.status !== 'Released' && movie.status],
      facts: [
        directors.length > 0 && [directors.length > 1 ? 'Directors' : 'Director', <People key="d" people={directors} />],
        writers.length > 0 && ['Written by', <People key="w" people={writers} />],
        ['Release date', formatDate(movie.release_date, 'long')],
        ['Runtime', formatRuntime(movie.runtime)],
        ['Original language', languageName(movie.original_language)],
        ['Made in', movie.production_countries?.map(({ name }) => name).slice(0, 4).join(', ')],
        ['Production', movie.production_companies?.map(({ name }) => name).slice(0, 4).join(', ')],
      ],
    };
  }
  const show = props.details.item;
  const seasons = (show.seasons || []).filter(({ season_number }) => season_number > 0).sort((a, b) => a.season_number - b.season_number);
  const [first, last] = [yearOf(show.first_air_date), yearOf(show.last_air_date)];
  const ended = show.status === 'Ended' || show.status === 'Canceled';
  const count = (value: number, word: string) => (value ? `${value} ${word}${value === 1 ? '' : 's'}` : '');
  return {
    name: show.name, original: show.original_name, date: show.first_air_date, seasons,
    line: [
      ended && last && last !== first ? `${first} to ${last}` : first,
      count(show.number_of_seasons, 'season'), count(show.number_of_episodes, 'episode'), show.status,
    ],
    facts: [
      Boolean(show.created_by?.length) && ['Created by', <People key="c" people={show.created_by!.map((person) => ({ job: 'Writer', ...person }))} />],
      ['First aired', formatDate(show.first_air_date, 'long')],
      [ended ? 'Last aired' : 'Latest episode', formatDate(show.last_air_date, 'long')],
      ['Seasons', show.number_of_seasons],
      ['Episodes', show.number_of_episodes],
      ['Episode length', formatRuntime(show.episode_run_time?.[0])],
      ['Network', show.networks?.map(({ name }) => name).slice(0, 3).join(', ')],
      ['Original language', languageName(show.original_language)],
    ],
  };
}

export default function TitlePage(props: Props) {
  const { type } = props;
  const { item, cast, crew, videos, keywords, images, related, similar, reviews } = props.details;
  const { name, original, line, facts, seasons } = read(props);
  const trailerKey = pickTrailer(videos);
  const saved = toSavedTitle(item, type);
  const lists = listsWithTitle(type, item.id);
  const articles = articlesWithTitle(type, item.id, name).slice(0, 3 - Math.min(lists.length, 2));
  const kind = type === 'tv' ? 'TV shows' : 'Movies';
  const shownFacts = (facts as ([string, React.ReactNode] | false)[]).filter((fact) => fact && fact[1]) as [string, React.ReactNode][];

  const scenes = images.backdrops.map(({ file_path }) => file_path);
  // The main trailer has its own button at the top.
  const clips = videos.filter(({ key }) => key !== trailerKey).slice(0, 6);

  const moreRails = [
    { id: 'recommended', title: 'You may also like', entries: related },
    { id: 'similar', title: type === 'tv' ? 'Similar shows' : 'Similar movies', entries: similar },
  ].filter(({ entries }) => entries.length > 0);

  const poster = item.poster_path && (
    <PictureButton name={name} poster={item.poster_path} scenes={scenes} label={`Enlarge the poster of ${name}`} className="w-full overflow-hidden rounded-art ring-1 ring-white/15">
      <TmdbImage src={tmdbImage(item.poster_path, 'w500')} alt={`${name} poster`} width={500} height={750} priority sizes="(max-width: 768px) 112px, 288px" className="aspect-[2/3] w-full object-cover" />
    </PictureButton>
  );

  return (
    <article>
      <header className="relative isolate">
        <div className="absolute inset-x-0 top-0 -z-10 h-[24rem] overflow-hidden md:h-[34rem]">
          {item.backdrop_path && (
            <TmdbImage src={tmdbImage(item.backdrop_path, 'w1280')} alt="" fill priority sizes="100vw" className="object-cover object-[50%_20%]" />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/65 to-ink/45" />
          <div className="absolute inset-0 hidden bg-linear-to-r from-ink/85 to-transparent to-75% md:block" />
        </div>

        <div className="wrap pt-6 pb-8 md:pt-9 md:pb-12">
          <Breadcrumbs items={[{ label: kind, href: type === 'tv' ? '/tv' : '/movies' }, { label: name }]} />
          <div className="grid grid-cols-[7rem_1fr] gap-x-4 pt-24 md:grid-cols-[15rem_1fr] md:gap-x-10 md:pt-24 lg:grid-cols-[18rem_1fr]">
            <div className="self-end md:row-span-2 md:self-start">{poster || <div className="grid aspect-[2/3] place-items-center rounded-art bg-card text-sm text-mute">No poster</div>}</div>
            <div className="min-w-0 self-end">
              <h1 className={`display break-words ${name.length > 34 ? 'text-[1.625rem] md:text-4xl lg:text-5xl' : 'text-[1.875rem] md:text-5xl lg:text-[3.75rem]'}`}>{name}</h1>
              {original && original !== name && <p className="mt-2 text-soft">Original title: {original}</p>}
              <p className="facts mt-3 text-[0.9375rem] text-white/85 md:mt-4">
                {line.filter(Boolean).map((part) => <span key={String(part)}>{part}</span>)}
              </p>
            </div>

            <div className="col-span-2 mt-5 md:col-span-1">
              <div className="flex items-center gap-3">
                <Rating value={item.vote_average} votes={item.vote_count} className="display text-[1.625rem]" />
                {Boolean(item.vote_average && item.vote_count) && (
                  <p className="text-sm leading-snug text-soft">out of 10<br />{item.vote_count!.toLocaleString('en-US')} {item.vote_count === 1 ? 'vote' : 'votes'} on TMDB</p>
                )}
              </div>
              {Boolean(item.genres?.length) && (
                <ul aria-label="Genres" className="mt-5 flex flex-wrap gap-2">
                  {item.genres!.map((genre) => <li key={genre.id}><ChipLink href={`/genre/${slugText(genre.name)}`}>{genre.name}</ChipLink></li>)}
                </ul>
              )}
              {item.overview && <div className="mt-5 max-w-3xl"><ReadMore text={item.overview} className="text-[1.0625rem] leading-relaxed text-white/85" /></div>}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a href={watchNowHref(type, item.id)} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
                  <Play aria-hidden className="fill-current" />Watch now
                </a>
                {trailerKey && <TrailerButton videoKey={trailerKey} title={name} variant="glass" label="Trailer" />}
                {saved && <TitleActions title={saved} />}
              </div>
            </div>
          </div>
        </div>
      </header>

      <AdBanner name="title-top" count={2} className="wrap pt-2 pb-10 md:pb-12" />

      <div className="wrap grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-12 md:space-y-14">
          {cast.length > 0 && (
            <section aria-labelledby="cast">
              <SectionHeading id="cast" title="Cast" />
              <PersonRail label="Cast" people={cast} />
            </section>
          )}

          {type === 'tv' && seasons.length > 0 && (
            <section aria-labelledby="seasons">
              <SectionHeading id="seasons" title="Seasons and episodes" />
              <Seasons showId={item.id} seasons={seasons} />
            </section>
          )}

          {(scenes.length > 0 || clips.length > 0) && (
            <section aria-labelledby="media">
              <SectionHeading id="media" title={clips.length === 0 ? 'Pictures' : scenes.length === 0 ? 'Videos' : 'Pictures and videos'} />
              <div className="space-y-5">
                {scenes.length > 0 && <PictureRail name={name} poster={item.poster_path} scenes={scenes} />}
                {clips.length > 0 && (
                  <ul aria-label="Videos" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {clips.map((clip) => (
                      <li key={clip.id}>
                        <TrailerButton videoKey={clip.key} title={name} label={clip.name} className="group flex w-full items-center gap-3.5 rounded-ctl border border-line bg-card p-3 text-left transition-colors hover:border-lime/60">
                          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-raised text-lime"><Play aria-hidden className="size-4 fill-current" /></span>
                          <span className="min-w-0">
                            <span className="block truncate text-[0.9375rem] font-semibold group-hover:text-lime">{clip.name}</span>
                            <span className="block text-sm text-mute">{clip.type}</span>
                          </span>
                        </TrailerButton>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          )}

          {reviews.results.length > 0 && (
            <section aria-labelledby="reviews">
              <SectionHeading id="reviews" title="Reviews" text="Written by members of TMDB." />
              <Reviews type={type} id={item.id} first={reviews.results.slice(0, 2)} total={reviews.total_results} pages={reviews.total_pages} />
            </section>
          )}

          {crew.length > 0 && (
            <section aria-labelledby="crew">
              <SectionHeading id="crew" title="Crew" />
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                {[...new Set(crew.map(({ job }) => job))].slice(0, 9).map((job) => (
                  <div key={job}>
                    <dt className="text-sm text-mute">{job === 'Original Music Composer' ? 'Music' : job === 'Director of Photography' ? 'Cinematography' : job}</dt>
                    <dd className="mt-0.5 text-[0.9375rem]"><People people={withJob(crew, job)} max={3} /></dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        <aside aria-label="Details" className="space-y-8 max-lg:mt-12">
          <WhereToWatch title={name} offers={getWatchOffers(type, item.id)} />
          {shownFacts.length > 0 && (
            <section aria-labelledby="facts" className="rounded-box border border-line bg-card p-5">
              <h2 id="facts" className="display text-lg">{type === 'tv' ? 'Show details' : 'Movie details'}</h2>
              <dl className="mt-4 space-y-3.5 text-[0.9375rem]">
                {shownFacts.map(([label, value]) => (
                  <div key={label}><dt className="text-sm text-mute">{label}</dt><dd className="mt-0.5">{value}</dd></div>
                ))}
              </dl>
            </section>
          )}
          {keywords.length > 0 && (
            <section aria-labelledby="themes">
              <h2 id="themes" className="display text-lg">Themes</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {keywords.slice(0, 12).map((keyword) => <li key={keyword.id}><ChipLink href={keywordHref(keyword)}>{keyword.name}</ChipLink></li>)}
              </ul>
            </section>
          )}
          {/* Phones and tablets get the one before the similar titles, which follows directly. */}
          <AdBanner name="title-side" className={moreRails.length > 0 ? 'max-lg:hidden' : undefined} />
        </aside>
      </div>

      <div className="wrap mt-4 divide-y divide-line/70">
        {lists.length + articles.length > 0 && (
          <section aria-labelledby="featured-in" className="section">
            <SectionHeading id="featured-in" title="In our collections and articles" />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {lists.slice(0, 3).map((list) => <CollectionCard key={list.slug} list={list} />)}
              {articles.map((article) => <ArticleCard key={article.slug} article={article} />)}
            </div>
          </section>
        )}
        {moreRails.length > 0 && <AdBanner name="title-similar" count={2} className="section" />}
        {moreRails.map(({ id, title, entries }) => (
          <section key={id} aria-labelledby={id} className="section">
            <SectionHeading id={id} title={title} />
            <TitleRail label={title} titles={railTitles(entries)} type={type} />
          </section>
        ))}
        {/* Without similar titles it would follow the banner in the side column. */}
        {moreRails.length > 0 && <NativeBanner className="section" />}
      </div>
    </article>
  );
}
