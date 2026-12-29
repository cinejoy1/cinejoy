import TmdbImage from '@/components/ui/TmdbImage';
import SaveButton from '@/components/cards/SaveButton';
import Rating from '@/components/ui/Rating';
import { yearOf } from '@/lib/format';
import { tmdbImage } from '@/lib/images';
import { mediaTypeOf, titleHref } from '@/lib/links';
import { toSavedTitle } from '@/lib/saved-titles';
import type { MediaType, TitleCard as Title } from '@/lib/tmdb-types';

interface Props {
  item: Title;
  type?: MediaType;
  /** Adds "TV" or "Movie". Useful where both are mixed. */
  showType?: boolean;
  /** For cards that are visible without scrolling. */
  priority?: boolean;
  sizes?: string;
  /** Replaces the watchlist button, for example with "Remove". */
  action?: React.ReactNode;
}

const GRID_SIZES = '(max-width: 640px) 45vw, (max-width: 1024px) 24vw, 200px';

export default function TitleCard({ item, type = mediaTypeOf(item), showType, priority, sizes = GRID_SIZES, action }: Props) {
  const name = item.title || item.name || 'Untitled';
  const year = yearOf(item.release_date || item.first_air_date);
  const saved = toSavedTitle(item, type);

  return (
    <article className="group/card relative">
      {/* A plain link: a click then loads the page that the CDN already holds. */}
      <a href={titleHref(item, type)} className="block">
        <div className="relative aspect-[2/3] overflow-hidden rounded-art bg-card ring-1 ring-white/8 transition-shadow duration-200 group-hover/card:ring-2 group-hover/card:ring-lime">
          {item.poster_path ? (
            <TmdbImage src={tmdbImage(item.poster_path, 'w342')} alt={`${name} poster`} fill sizes={sizes} priority={priority} className="object-cover" />
          ) : (
            <span className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-soft">{name}</span>
          )}
        </div>
        <h3 className="mt-2.5 line-clamp-2 text-[0.9375rem] leading-snug font-semibold text-white transition-colors group-hover/card:text-lime">{name}</h3>
        <p className="mt-1 flex items-center gap-2 text-sm text-soft">
          <Rating value={item.vote_average} votes={item.vote_count} />
          {year && <span>{year}</span>}
          {showType && <span className="text-mute">{type === 'tv' ? 'TV' : 'Movie'}</span>}
        </p>
      </a>
      {action ?? (saved && <SaveButton title={saved} />)}
    </article>
  );
}
