'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Check, Clapperboard, Clock, Copy, Star } from 'lucide-react';
import { formatRuntime, yearOf } from '@/lib/format';
import { titleHref } from '@/lib/links';
import { isSaved, setSaved, toSavedTitle, type SavedList } from '@/lib/saved-titles';
import type { TitleSummary } from '@/lib/tmdb-types';

export interface ListEntry {
  note: string;
  title: TitleSummary;
  /** The film the list is based on. It is shown first, without a number. */
  basis?: boolean;
}

const WatchlistIcon = ({ active }: { active: boolean }) => (
  <svg className={`w-5 h-5 transition-all ${active ? 'fill-blue-900 text-blue-200' : ''}`} fill={active ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
  </svg>
);

const TrailerIcon = () => (
  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
    <path d="M8 5v14l11-7z" />
  </svg>
);

const LikeIcon = ({ active }: { active: boolean }) => (
  <svg className={`w-5 h-5 ${active ? 'fill-white' : ''}`} fill={active ? 'white' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
  </svg>
);

const keyOf = (title: TitleSummary) => `${title.media_type}-${title.id}`;

function savedKeys(list: SavedList, entries: ListEntry[]): Set<string> {
  return new Set(entries.filter(({ title }) => {
    const saved = toSavedTitle(title);
    return saved && isSaved(list, saved);
  }).map(({ title }) => keyOf(title)));
}

export default function ListEntries({ entries }: { entries: ListEntry[] }) {
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [watchlisted, setWatchlisted] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState<TitleSummary | null>(null);
  const [trailer, setTrailer] = useState<TitleSummary | null>(null);

  // Read after the first render: the server does not know what this browser saved.
  useEffect(() => {
    setLiked(savedKeys('favorites', entries));
    setWatchlisted(savedKeys('watchlist', entries));
  }, [entries]);

  useEffect(() => {
    if (!trailer) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setTrailer(null);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', close);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', close);
    };
  }, [trailer]);

  const toggle = (list: 'favorites' | 'watchlist', title: TitleSummary) => {
    const saved = toSavedTitle(title);
    const current = list === 'favorites' ? liked : watchlisted;
    if (!saved || !setSaved(list, saved, !current.has(keyOf(title)))) return;
    (list === 'favorites' ? setLiked : setWatchlisted)(savedKeys(list, entries));
  };

  const copyTitle = async (title: TitleSummary) => {
    try {
      await navigator.clipboard.writeText(title.title);
      setCopied(title);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // The browser refused access to the clipboard, so no "copied" mark is shown.
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-3 sm:gap-4 md:gap-5">
        {entries.map(({ note, title, basis }, index) => {
          const position = entries.slice(0, index + 1).filter((entry) => !entry.basis).length;
          const isTV = title.media_type === 'tv';
          const href = titleHref(title);
          const year = yearOf(title.release_date) || 'N/A';
          const rating = title.vote_average ? title.vote_average.toFixed(1) : 'N/A';
          const isLiked = liked.has(keyOf(title));
          const isWatchlisted = watchlisted.has(keyOf(title));

          return (
            <div
              key={`${title.media_type}-${title.id}`}
              className="group relative bg-[#0A0E14] border border-white/5 rounded-xl sm:rounded-2xl overflow-hidden hover:border-[#01FAFD]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[#01FAFD]/5 hover:-translate-y-1"
            >
              <div className="flex flex-row gap-3 sm:gap-4 md:gap-5 p-3 sm:p-4 md:p-5">
                <Link href={href} className="relative group/poster flex-shrink-0">
                  <div className="relative w-[100px] sm:w-[120px] md:w-[140px] lg:w-[160px] aspect-[2/3] overflow-hidden rounded-xl bg-[#10151D]">
                    {title.poster_path && (
                      <Image
                        src={`https://image.tmdb.org/t/p/w500${title.poster_path}`}
                        alt={title.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover/poster:scale-110"
                        sizes="(max-width: 640px) 100px, (max-width: 768px) 120px, (max-width: 1024px) 140px, 160px"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/poster:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="flex flex-col items-center gap-2">
                        <Clapperboard className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                        <span className="text-white text-xs font-bold uppercase tracking-wider">View Details</span>
                      </div>
                    </div>
                    <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-yellow-400 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-current" />
                      {rating}
                    </div>
                    <div className="absolute top-2 left-2 bg-[#01FAFD] text-[#06080C] text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                      {basis ? '★' : position}
                    </div>
                    <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-0.5 rounded text-[8px] sm:text-[9px] font-bold text-white uppercase tracking-wider border border-white/20">
                      {isTV ? 'TV SHOW' : 'MOVIE'}
                    </div>
                  </div>
                </Link>

                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Link href={href} className="min-w-0 flex-1">
                      <h3 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold text-white group-hover:text-[#01FAFD] transition-colors truncate">
                        {title.title}
                      </h3>
                    </Link>
                    <button
                      onClick={() => copyTitle(title)}
                      className="flex items-center gap-1 text-gray-500 hover:text-white transition-colors shrink-0"
                      title="Copy title"
                      aria-label={`Copy title: ${title.title}`}
                    >
                      {copied === title ? (
                        <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm md:text-base text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                      {year}
                    </span>
                    {title.genres && title.genres.length > 0 && (
                      <>
                        <span>•</span>
                        <span className="text-gray-400">
                          {title.genres.slice(0, 2).map((g) => g.name).join(', ')}
                        </span>
                      </>
                    )}
                    {title.runtime && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1 whitespace-nowrap">
                          <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                          {formatRuntime(title.runtime)}
                        </span>
                      </>
                    )}
                  </div>

                  <div
                    className="text-gray-400 text-sm sm:text-base leading-relaxed my-2 line-clamp-2"
                    dangerouslySetInnerHTML={{
                      __html: note || '',
                    }}
                  />

                  <div className="flex flex-wrap items-center gap-2 mt-auto pt-2 sm:pt-3 border-t border-white/5">
                    {title.trailerKey && (
                      <button
                        onClick={() => setTrailer(title)}
                        className="flex items-center gap-1.5 bg-[#01FAFD] hover:bg-[#3FF9FB] text-[#06080C] font-bold px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-all text-xs sm:text-sm hover:scale-105 whitespace-nowrap"
                      >
                        <TrailerIcon />
                        <span>Watch Trailer</span>
                      </button>
                    )}

                    <Link
                      href={href}
                      className="flex items-center gap-1.5 bg-[#10151D] hover:bg-[#161C26] text-gray-300 hover:text-white font-medium px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-all text-xs sm:text-sm hover:scale-105 whitespace-nowrap border border-white/5"
                    >
                      <Clapperboard className="w-5 h-5" />
                      <span>{isTV ? 'View Show' : 'View Movie'}</span>
                    </Link>

                    <button
                      onClick={() => toggle('favorites', title)}
                      aria-pressed={isLiked}
                      aria-label={isLiked ? 'Remove from Favorites' : 'Add to Favorites'}
                      className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-all text-xs sm:text-sm hover:scale-105 ${
                        isLiked
                          ? 'bg-[#01FAFD] text-[#06080C] hover:bg-[#3FF9FB]'
                          : 'bg-[#10151D] text-gray-300 hover:bg-[#161C26] hover:text-white border border-white/5'
                      }`}
                      title={isLiked ? 'Remove from Favorites' : 'Add to Favorites'}
                    >
                      <LikeIcon active={isLiked} />
                    </button>

                    <button
                      onClick={() => toggle('watchlist', title)}
                      aria-pressed={isWatchlisted}
                      aria-label={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
                      className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-all text-xs sm:text-sm hover:scale-105 ${
                        isWatchlisted
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-[#10151D] text-gray-300 hover:bg-[#161C26] hover:text-white border border-white/5'
                      }`}
                      title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
                    >
                      <WatchlistIcon active={isWatchlisted} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trailer Modal */}
      {trailer && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 md:p-8 bg-black/90 backdrop-blur-md" onClick={() => setTrailer(null)}>
          <div className="relative w-full max-w-6xl aspect-video bg-black rounded-xl sm:rounded-2xl overflow-hidden border border-[#01FAFD]/40 shadow-[0_0_50px_rgba(1,250,253,0.3)]" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setTrailer(null)}
              className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-black/60 hover:bg-[#01FAFD] text-white hover:text-[#06080C] rounded-full flex items-center justify-center transition-all border border-white/20 hover:border-[#01FAFD] backdrop-blur-sm"
              aria-label="Close Trailer"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg border border-white/10">
              <p className="text-white text-xs sm:text-sm font-bold truncate max-w-[200px]">{trailer.title}</p>
            </div>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${trailer.trailerKey}?autoplay=1&rel=0`}
              title={`${trailer.title} trailer`}
              className="w-full h-full border-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </>
  );
}
