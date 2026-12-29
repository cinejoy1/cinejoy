'use client';

import { useEffect, useRef, useState } from 'react';
import TmdbImage from '@/components/ui/TmdbImage';
import { Play } from 'lucide-react';
import LoadError from '@/components/LoadError';
import { Button, buttonClass } from '@/components/ui/Button';
import Rating from '@/components/ui/Rating';
import { Skeleton } from '@/components/ui/Skeleton';
import { catalogGet } from '@/lib/catalog-api';
import { formatDate, yearOf } from '@/lib/format';
import { tmdbImage } from '@/lib/images';
import type { TVShow } from '@/lib/tmdb-types';
import { cn } from '@/lib/utils';
import { episodeHref } from '@/lib/watch';

type Season = TVShow['seasons'][number];

interface Episode {
  id: number;
  episode_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  air_date: string | null;
  runtime: number | null;
  vote_average: number;
  vote_count?: number;
}

const FIRST = 6;

/** One season at a time. Its episodes are requested when this part of the page comes into view. */
export default function Seasons({ showId, seasons }: { showId: number; seasons: Season[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [number, setNumber] = useState(seasons[0].season_number);
  const [loaded, setLoaded] = useState<Record<number, Episode[]>>({});
  const [failed, setFailed] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [all, setAll] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) setNear(true);
    }, { rootMargin: '400px' });
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const episodes = loaded[number];
  const missing = !episodes;
  useEffect(() => {
    if (!near || !missing) return;
    const controller = new AbortController();
    catalogGet<{ episodes?: Episode[] }>(`tv/${showId}/season/${number}`, {}, controller.signal)
      .then((data) => setLoaded((current) => ({ ...current, [number]: data.episodes || [] })))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(number);
      });
    return () => controller.abort();
  }, [near, missing, showId, number, attempt]);

  const season = seasons.find((entry) => entry.season_number === number)!;
  const nameOf = (entry: Season) => entry.name || `Season ${entry.season_number}`;
  const choose = (next: number) => {
    setNumber(next);
    setFailed(null);
    setAll(false);
  };

  return (
    <div ref={root}>
      {seasons.length > 1 && (
        <div role="group" aria-label="Choose a season" className="no-bar -mx-4 mb-5 flex gap-2.5 overflow-x-auto px-4 py-1 md:mx-0 md:px-1">
          {seasons.map((entry) => (
            <button
              key={entry.season_number}
              type="button"
              aria-pressed={entry.season_number === number}
              onClick={() => choose(entry.season_number)}
              className={cn('flex w-44 shrink-0 items-center gap-3 rounded-ctl border bg-card p-2 text-left transition-colors', entry.season_number === number ? 'border-lime' : 'border-line hover:border-lime/50')}
            >
              <span className="relative h-16 w-11 shrink-0 overflow-hidden rounded bg-raised">
                {entry.poster_path && <TmdbImage src={tmdbImage(entry.poster_path, 'w92')} alt="" fill sizes="44px" className="object-cover" />}
              </span>
              <span className="min-w-0">
                <span className={cn('line-clamp-2 text-sm leading-tight font-semibold', entry.season_number === number && 'text-lime')}>{nameOf(entry)}</span>
                <span className="mt-1 block text-[0.8125rem] text-soft">{[yearOf(entry.air_date) || 'To be announced', entry.episode_count > 0 && `${entry.episode_count} ep.`].filter(Boolean).join(', ')}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {season.overview && <p className="mb-5 max-w-3xl text-soft">{season.overview}</p>}

      {failed === number ? (
        <LoadError message="The episodes could not be loaded." onRetry={() => { setFailed(null); setAttempt(attempt + 1); }} />
      ) : !episodes ? (
        <div role="status" aria-label="Loading episodes" className="space-y-3">
          {Array.from({ length: Math.min(FIRST, Math.max(season.episode_count, 1)) }, (_, index) => <Skeleton key={index} className="h-36 sm:h-32" />)}
        </div>
      ) : episodes.length === 0 ? (
        <p className="rounded-box border border-dashed border-line p-8 text-center text-soft">No episodes have been announced for this season.</p>
      ) : (
        <>
          <ol className="space-y-3">
            {(all ? episodes : episodes.slice(0, FIRST)).map((episode) => (
              <li key={episode.id} className="flex gap-4 rounded-box border border-line bg-card p-3 max-sm:flex-wrap">
                <div className="relative aspect-video w-32 shrink-0 self-start overflow-hidden rounded-ctl bg-raised sm:w-44">
                  {episode.still_path && <TmdbImage src={tmdbImage(episode.still_path, 'w342')} alt="" fill sizes="(max-width: 640px) 128px, 176px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="leading-snug font-semibold"><span className="text-lime">{episode.episode_number}.</span> {episode.name || `Episode ${episode.episode_number}`}</h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-soft">
                    <span>{formatDate(episode.air_date) || 'To be announced'}</span>
                    {episode.runtime && <span>{episode.runtime} min</span>}
                    {episode.vote_average > 0 && <Rating value={episode.vote_average} votes={episode.vote_count} />}
                  </p>
                  {episode.overview && <p className="mt-2 line-clamp-2 text-[0.9375rem] text-soft max-sm:hidden">{episode.overview}</p>}
                </div>
                <a
                  href={episodeHref(showId, number, episode.episode_number)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch now: season ${number}, episode ${episode.episode_number}`}
                  className={buttonClass({ variant: 'secondary' }, 'max-sm:w-full sm:self-center')}
                >
                  <Play aria-hidden className="fill-current" />Watch now
                </a>
              </li>
            ))}
          </ol>
          {episodes.length > FIRST && (
            <Button variant="secondary" aria-expanded={all} onClick={() => setAll(!all)} className="mt-4">
              {all ? 'Show fewer episodes' : `Show all ${episodes.length} episodes`}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
