'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { yearOf } from '@/lib/format';
import { titleHref } from '@/lib/links';
import type { Movie } from '@/lib/tmdb-types';

export default function TrendingCarousel({ movies }: { movies: Movie[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (movies.length <= 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % movies.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [movies.length]);

  const center = movies[index];
  if (!center) return null;
  const left = movies[(index - 1 + movies.length) % movies.length];
  const right = movies[(index + 1) % movies.length];

  return (
    <section className="relative w-full min-h-screen xl:min-h-[90vh] flex items-center overflow-hidden pt-28 pb-16 lg:py-0">
      <div className="absolute inset-y-0 left-0 w-32 z-[15] pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-32 z-[15] pointer-events-none" />

      <div className="absolute inset-0 z-0 transition-all duration-1000 ease-in-out">
        <Image
          src={`https://image.tmdb.org/t/p/w1280${center.backdrop_path}`}
          alt=""
          fill
          sizes="100vw"
          className="object-cover scale-105 opacity-25 filter blur-[1px] transition-all duration-1000"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden hidden md:block">
        <div className="absolute top-12 left-1/4 w-[500px] h-[500px] bg-[#01FAFD]/10 rounded-full blur-[140px] motion-safe:animate-pulse" />
        <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-[#01D4D7]/10 rounded-full blur-[120px] motion-safe:animate-pulse" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-16 lg:px-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        <div className="lg:col-span-7 text-center lg:text-left order-2 lg:order-1">
          <h2 className="text-3xl sm:text-5xl md:text-6xl xl:text-7xl font-black tracking-tight text-white uppercase leading-[1.05] md:leading-[0.95] drop-shadow-2xl mb-6">
            Find Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3FF9FB] via-[#01FAFD] to-[#01D4D7]">
              Next Movie
            </span>
          </h2>

          <div className="text-gray-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto lg:mx-0 mb-8 leading-relaxed font-normal normal-case space-y-5">
            <p className="text-gray-300 leading-relaxed mb-4">
              See what is trending today, compare ratings, watch trailers and check the cast and crew before you decide. Save anything that looks good to your watchlist.
            </p>
            <p className="text-xs sm:text-sm md:text-base text-gray-400 border-l-2 border-[#01FAFD] pl-4 italic">
              Not sure what you feel like? Answer a few questions in Movie Match and get suggestions that fit your mood.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 pt-6 border-t border-[#1a2230]/60 text-gray-500 font-mono text-[10px] uppercase tracking-widest">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#01FAFD]" /> Trailers & Ratings
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#01FAFD]" /> No Account Required
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#01FAFD]" /> Personal Watchlist
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center justify-center order-1 lg:order-2 w-full h-[450px] md:h-[500px] relative overflow-hidden px-4 select-none">
          <div className="relative w-full h-full flex items-center justify-center">
            {left && (
              <div className="absolute left-0 w-[45%] aspect-[2/3] rounded-2xl overflow-hidden opacity-25 filter blur-[1px] transform -translate-x-[20%] scale-85 bg-[#0A0E14] border border-white/5 shadow-2xl transition-all duration-1000 z-10 pointer-events-none hidden sm:block">
                <Image
                  src={`https://image.tmdb.org/t/p/w342${left.poster_path}`}
                  alt=""
                  fill
                  sizes="200px"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}

            {(
              <div className="absolute w-[85%] sm:w-[75%] sm:left-6 lg:left-8 aspect-[2/3] rounded-2xl bg-gradient-to-b from-[#161C26] to-[#0A0E14] p-[1px] shadow-2xl shadow-black/95 transition-all duration-1000 z-30">
                <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#1a2230] via-transparent to-[#01FAFD]/30 rounded-2xl opacity-70" />
                <div className="relative z-10 w-full h-full rounded-2xl overflow-hidden group">
                  <Image
                    src={`https://image.tmdb.org/t/p/w500${center.poster_path}`}
                    alt={center.title}
                    fill
                    sizes="(max-width: 1024px) 60vw, 380px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />
                  <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[10px] font-bold text-white uppercase tracking-wider shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-[#01FAFD] motion-safe:animate-ping" />
                    Now Trending
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-6 flex flex-col justify-end translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <h3 className="text-white text-lg sm:text-xl font-black uppercase tracking-tight line-clamp-2 drop-shadow-md mb-2">
                      {center.title}
                    </h3>
                    <div className="flex items-center gap-4 text-[10px] font-mono text-gray-400">
                      <span className="flex items-center gap-1 text-[#01FAFD] font-bold">
                        ★ {center.vote_average ? center.vote_average.toFixed(1) : 'N/A'}
                      </span>
                      <span>{yearOf(center.release_date)}</span>
                    </div>
                    <p className="text-gray-400 text-[11px] line-clamp-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 leading-relaxed">
                      {center.overview}
                    </p>
                    <Link
                      href={titleHref(center, 'movie')}
                      className="mt-4 w-full py-2.5 text-center bg-[#01FAFD] text-[#06080C] font-bold uppercase tracking-wider text-xs rounded-lg hover:bg-[#3FF9FB] transition-colors duration-200 shadow-xl "
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {right && (
              <div className="absolute right-0 w-[45%] aspect-[2/3] rounded-2xl overflow-hidden opacity-25 filter blur-[1px] transform translate-x-[20%] scale-85 bg-[#0A0E14] border border-white/5 shadow-2xl transition-all duration-1000 z-10 pointer-events-none hidden sm:block">
                <Image
                  src={`https://image.tmdb.org/t/p/w342${right.poster_path}`}
                  alt=""
                  fill
                  sizes="200px"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
