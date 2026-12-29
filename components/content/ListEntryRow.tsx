import TmdbImage from '@/components/ui/TmdbImage';
import Link from 'next/link';
import FavoriteButton from '@/components/cards/FavoriteButton';
import SaveButton from '@/components/cards/SaveButton';
import TrailerButton from '@/components/title/TrailerButton';
import CopyButton from '@/components/ui/CopyButton';
import Rating from '@/components/ui/Rating';
import { formatRuntime, yearOf } from '@/lib/format';
import { tmdbImage } from '@/lib/images';
import { titleHref } from '@/lib/links';
import { toSavedTitle } from '@/lib/saved-titles';
import type { TitleSummary } from '@/lib/tmdb-types';

export interface ListEntry {
  note: string;
  title: TitleSummary;
  /** The film the list is based on. It is shown first, without a number. */
  basis?: boolean;
}

/** One title of a collection: its place, poster, facts, note and actions. */
export default function ListEntryRow({ entry: { note, title, basis }, position }: { entry: ListEntry; position?: number }) {
  const href = titleHref(title);
  const saved = toSavedTitle(title);
  const facts = [
    yearOf(title.release_date), title.media_type === 'tv' ? 'TV show' : formatRuntime(title.runtime),
    title.genres?.slice(0, 2).map(({ name }) => name).join(', '),
  ].filter(Boolean);

  return (
    <div className={`grid grid-cols-[6rem_1fr] gap-x-4 gap-y-4 sm:grid-cols-[8.5rem_1fr] sm:gap-x-6 ${basis ? 'rounded-box border border-lime/40 bg-card p-4 sm:p-5' : ''}`}>
      <Link href={href} prefetch={false} tabIndex={-1} aria-hidden className="relative aspect-[2/3] self-start overflow-hidden rounded-art bg-card ring-1 ring-white/8 transition-shadow hover:ring-2 hover:ring-lime sm:row-span-2">
        {title.poster_path && <TmdbImage src={tmdbImage(title.poster_path, 'w342')} alt="" fill sizes="(max-width: 640px) 96px, 136px" className="object-cover" />}
      </Link>
      <div className="min-w-0">
        {basis && <p className="mb-1 text-sm font-semibold text-lime">If you liked</p>}
        <h3 className="display text-xl md:text-2xl">
          {position !== undefined && <span className="text-lime tabular-nums">{position}. </span>}
          <Link href={href} prefetch={false} className="hover:text-lime">{title.title}</Link>
        </h3>
        <p className="facts mt-2 text-sm text-soft">
          <Rating value={title.vote_average} votes={title.vote_count} />
          {facts.map((fact) => <span key={fact}>{fact}</span>)}
        </p>
        {/* The notes in /content may use simple HTML such as <strong>. */}
        <div className="mt-3 text-[0.9875rem] leading-relaxed text-white/80 [&_strong]:text-white" dangerouslySetInnerHTML={{ __html: note }} />
      </div>
      <div className="flex flex-wrap items-center gap-2.5 max-sm:col-span-2">
        {saved && <SaveButton title={saved} look="secondary" />}
        {title.trailerKey && <TrailerButton videoKey={title.trailerKey} title={title.title} label="Trailer" />}
        {saved && <FavoriteButton title={saved} />}
        <CopyButton text={title.title} label={`Copy title: ${title.title}`} variant="ghost" iconOnly />
      </div>
    </div>
  );
}
