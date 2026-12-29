'use client';

import { useState } from 'react';
import TmdbImage from '@/components/ui/TmdbImage';
import SaveButton from '@/components/cards/SaveButton';
import TrailerButton from '@/components/title/TrailerButton';
import { ButtonLink } from '@/components/ui/Button';
import Rating from '@/components/ui/Rating';
import { formatRuntime, yearOf } from '@/lib/format';
import { tmdbImage } from '@/lib/images';
import { titleHref } from '@/lib/links';
import { toSavedTitle } from '@/lib/saved-titles';
import type { FeaturedMovie } from '@/lib/server/home';
import { cn } from '@/lib/utils';

/** Today's leading movies. The visitor chooses one; nothing changes by itself. */
export default function HomeHero({ slides }: { slides: FeaturedMovie[] }) {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  if (!slide) return null;
  const { movie, genres, runtime, trailerKey } = slide;
  const saved = toSavedTitle(movie, 'movie');
  const facts = [yearOf(movie.release_date), formatRuntime(runtime), genres.join(', ')].filter(Boolean);

  return (
    <section aria-label="Trending today" className="relative isolate overflow-hidden border-b border-line/60">
      <TmdbImage
        key={movie.id}
        src={tmdbImage(movie.backdrop_path, 'w1280')}
        alt=""
        fill
        priority={index === 0}
        sizes="100vw"
        className="-z-20 object-cover object-[50%_18%]"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/70 to-ink/20 md:bg-linear-to-r md:from-ink md:via-ink/75 md:via-40% md:to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-linear-to-t from-ink to-transparent" />

      <div className="wrap flex min-h-[33rem] flex-col justify-end gap-8 pt-40 pb-7 md:min-h-[clamp(30rem,64vh,38rem)] md:pt-16 md:pb-9">
        {/* The heading of the page describes the site; the film has the big type. */}
        <div className="max-w-2xl">
          <h1 className="text-[0.9375rem] font-semibold text-lime">Cinejoy: discover movies and TV shows worth your evening</h1>
          <h2 className="display mt-3 text-[2.375rem] sm:text-5xl lg:text-[3.75rem]">{movie.title}</h2>
          <p className="facts mt-4 text-[0.9375rem] text-white/85">
            <Rating value={movie.vote_average} votes={movie.vote_count} />
            {facts.map((fact) => <span key={fact}>{fact}</span>)}
          </p>
          {movie.overview && <p className="mt-4 line-clamp-3 max-w-xl text-base text-white/80 md:text-[1.0625rem]">{movie.overview}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={titleHref(movie, 'movie')} size="md">View details</ButtonLink>
            {saved && <SaveButton key={movie.id} title={saved} look="glass" />}
            {trailerKey && <TrailerButton key={trailerKey} videoKey={trailerKey} title={movie.title} variant="glass" label="Trailer" />}
          </div>
        </div>

        {slides.length > 1 && (
          <div role="group" aria-label="Choose a trending movie" className="no-bar -mx-4 flex gap-3 overflow-x-auto px-4 pt-1 pb-1 md:mx-0 md:px-0">
            {slides.map((entry, position) => (
              <button
                key={entry.movie.id}
                type="button"
                aria-pressed={position === index}
                onClick={() => setIndex(position)}
                className={cn(
                  'group flex w-[13.5rem] shrink-0 items-center gap-3 rounded-ctl border bg-black/55 p-2 pr-3 text-left transition-colors lg:w-0 lg:flex-1',
                  position === index ? 'border-lime' : 'border-white/15 hover:border-white/50',
                )}
              >
                <span className="relative h-15 w-10 shrink-0 overflow-hidden rounded">
                  <TmdbImage src={tmdbImage(entry.movie.poster_path, 'w92')} alt="" fill sizes="40px" className="object-cover" />
                </span>
                <span className={cn('line-clamp-2 text-sm font-semibold', position === index ? 'text-lime' : 'text-white')}>{entry.movie.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
