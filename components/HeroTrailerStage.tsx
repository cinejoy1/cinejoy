'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from "next/image";
import Link from "next/link";
import { formatRuntime, truncate, yearOf } from "@/lib/format";
import { titleHref } from "@/lib/links";
import type { FeaturedMovie } from "@/lib/server/home";

export default function HeroTrailerStage({ slides }: { slides: FeaturedMovie[] }) {
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [showPoster, setShowPoster] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const stageRef = useRef<HTMLElement>(null);

  const goTo = useCallback((index: number) => {
    setActiveSlideIdx(index);
    setShowPoster(true);
    setIsMuted(true);
    setIsTransitioning(true);
  }, []);

  useEffect(() => {
    if (!isTransitioning) return;
    const timer = setTimeout(() => setIsTransitioning(false), 700);
    return () => clearTimeout(timer);
  }, [isTransitioning, activeSlideIdx]);

  const step = (offset: number) => {
    if (!isTransitioning) goTo((activeSlideIdx + offset + slides.length) % slides.length);
  };

  // Next slide after 15 seconds, unless the visitor turned the sound on.
  useEffect(() => {
    if (slides.length <= 1 || !isMuted) return;
    const timer = setTimeout(() => goTo((activeSlideIdx + 1) % slides.length), 15000);
    return () => clearTimeout(timer);
  }, [activeSlideIdx, slides.length, isMuted, goTo]);

  const active = slides[activeSlideIdx];
  const trailerKey = active?.trailerKey;

  // The poster covers the player for the first seconds, while the trailer starts.
  useEffect(() => {
    if (!trailerKey) return;
    const timer = setTimeout(() => setShowPoster(false), 3000);
    return () => clearTimeout(timer);
  }, [activeSlideIdx, trailerKey]);

  if (!active) return null;

  const toggleMute = () => {
    // The player is on another site, so the sound is switched with a message.
    const message = JSON.stringify({ event: 'command', func: isMuted ? 'unMute' : 'mute', args: [] });
    stageRef.current?.querySelectorAll('iframe').forEach((frame) => {
      if (frame.offsetParent) frame.contentWindow?.postMessage(message, 'https://www.youtube-nocookie.com');
    });
    setIsMuted(!isMuted);
  };

  const { movie, crew: currentCrew } = active;
  const { title } = movie;
  const year = yearOf(movie.release_date);
  const runtime = formatRuntime(movie.runtime);
  const genres = (movie.genres || []).slice(0, 3).map((genre) => genre.name);
  const youtubeUrl = trailerKey
    ? `https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&rel=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&loop=1&playlist=${trailerKey}&enablejsapi=1`
    : null;

  return (
    <section ref={stageRef} className="relative w-full bg-[#06080C] overflow-hidden select-none">
      
      {/* PATTERN SQUARES BACKGROUND */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(to right, rgba(1, 250, 253, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(1, 250, 253, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* DESKTOP LAYOUT (md and up) */}
      <div className="hidden md:flex w-full h-screen relative z-10">
        {/* LEFT: Video */}
        <div className="relative w-[45%] h-full">
          <div className="relative w-full h-full">

            <div className="absolute inset-0 z-10">
              <Image
                src={`https://image.tmdb.org/t/p/w780${movie.poster_path}`}
                alt={title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 45vw"
                referrerPolicy="no-referrer"
              />
            </div>

            {youtubeUrl && (
              <div className="absolute inset-0 z-20 overflow-hidden">
                <iframe
                  src={youtubeUrl}
                  className="absolute top-1/2 left-1/2"
                  style={{
                    width: '350.78vh',
                    height: '100%',
                    transform: 'translate(-50%, -50%)',
                    border: 'none',
                    pointerEvents: 'none',
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen={false}
                  loading="lazy"
                  title={`${title} trailer`}
                />
                <div className="absolute bottom-0 left-0 right-0 z-[25] pointer-events-none" style={{
                  height: '100px',
                  background: 'linear-gradient(to top, #06080C 0%, transparent 100%)',
                }} />
                <div className="absolute top-0 left-0 right-0 z-[25] pointer-events-none" style={{
                  height: '70px',
                  background: 'linear-gradient(to bottom, #06080C 0%, transparent 100%)',
                }} />
              </div>
            )}

            <div 
              className={`absolute inset-0 transition-all duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] z-40 ${
                showPoster 
                  ? 'opacity-100' 
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <Image
                src={`https://image.tmdb.org/t/p/w780${movie.poster_path}`}
                alt={title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 45vw"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#06080C] to-transparent z-30 pointer-events-none" />

            {!showPoster && youtubeUrl && (
              <button
                onClick={toggleMute}
                aria-label={isMuted ? 'Turn sound on' : 'Turn sound off'}
                className="absolute top-8 right-8 z-[60] w-10 h-10 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/70 hover:text-[#01FAFD] hover:bg-[#01FAFD]/10 hover:border-[#01FAFD]/50 transition-all duration-300"
              >
                {isMuted ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                )}
              </button>
            )}

            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-3 z-[60]">
              <button
                onClick={() => step(-1)}
                aria-label="Previous trailer"
                disabled={slides.length <= 1}
                className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/50 hover:text-[#01FAFD] hover:bg-[#01FAFD]/10 hover:border-[#01FAFD]/50 transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <div className="px-4 py-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10">
                <span className="text-white text-xs font-medium tracking-wider">
                  {String(activeSlideIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                </span>
              </div>
              
              <button
                onClick={() => step(1)}
                aria-label="Next trailer"
                disabled={slides.length <= 1}
                className="w-11 h-11 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/50 hover:text-[#01FAFD] hover:bg-[#01FAFD]/10 hover:border-[#01FAFD]/50 transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Info */}
        <div className="w-[55%] h-full bg-[#06080C] flex flex-col justify-between px-16 xl:px-20 py-10 xl:py-14">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#01FAFD]" />
              <span className="text-white/80 text-xs font-bold tracking-[0.3em] uppercase">FlixTor</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-white/30 text-[10px] tracking-wider uppercase">Trending</span>
              <div className="w-1.5 h-1.5 rounded-full bg-[#01FAFD] animate-pulse ml-1" />
            </div>
          </div>

          <div className={`flex-1 flex flex-col justify-center transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] ${
            isTransitioning ? 'opacity-0 translate-y-6' : 'opacity-100 translate-y-0'
          }`}>
            <div className="flex items-center gap-2 mb-4 xl:mb-5 flex-wrap">
              {genres.map((genre, i) => (
                <span key={i} className="px-3 py-1 text-[10px] font-medium tracking-[0.15em] uppercase text-[#01FAFD]/70 border border-[#01FAFD]/20 rounded-full bg-[#01FAFD]/5">
                  {genre}
                </span>
              ))}
            </div>

            <h2 className="text-4xl xl:text-6xl 2xl:text-7xl font-black text-white mb-4 xl:mb-5 tracking-tight leading-[0.95]">
              {title}
            </h2>

            <div className="flex items-center flex-wrap gap-3 xl:gap-5 mb-5 xl:mb-6 text-sm">
              <span className="flex items-center gap-1.5 text-white/80">
                <svg className="w-4 h-4 text-[#01FAFD] fill-[#01FAFD]" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="font-bold">{movie.vote_average?.toFixed(1)}</span>
              </span>
              <span className="text-white/20">|</span>
              <span className="text-white/50 font-medium">{year}</span>
              <span className="text-white/20 hidden sm:inline">|</span>
              {runtime && <span className="text-white/50 font-medium hidden sm:inline">{runtime}</span>}
            </div>
            
            <p className="text-white/40 text-xs xl:text-sm leading-[1.7] max-w-lg mb-6 xl:mb-8 line-clamp-3 xl:line-clamp-none">
              {truncate(movie.overview, 180)}
            </p>

            {currentCrew.length > 0 && (
              <div className="mb-6 xl:mb-8">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-4 h-[1px] bg-[#01FAFD]/50" />
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/30">
                    Featured Crew
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-6 xl:gap-x-8 gap-y-3">
                  {currentCrew.map((person, index) => (
                    <div key={`${person.id}-${index}`} className="flex items-center gap-3 group cursor-default">
                      <div className="relative w-8 h-8 rounded-full overflow-hidden bg-white/5 ring-1 ring-white/10 group-hover:ring-[#01FAFD]/50 transition-all duration-300">
                        {person.profile_path ? (
                          <Image
                            src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                            alt={person.name}
                            fill
                            sizes="32px"
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/30 text-xs font-bold">
                            {person.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="text-white/70 text-xs font-medium block group-hover:text-white transition-colors">{person.name}</span>
                        <span className="text-white/25 text-[10px] tracking-wider uppercase">{person.job}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center flex-wrap gap-3 xl:gap-4 pb-5">
              <Link 
                href={titleHref(movie, 'movie')}
                className="group inline-flex items-center gap-2 xl:gap-3 px-6 xl:px-8 py-3 xl:py-3.5 bg-[#01FAFD] text-[#06080C] rounded-lg font-bold text-xs tracking-[0.15em] uppercase hover:bg-[#3FF9FB] transition-all duration-300 shadow-lg shadow-[#01FAFD]/20 hover:shadow-[#01FAFD]/30 hover:scale-[1.02]"
              >
                View Details
              </Link>
            </div>
          </div>

          <div className="flex items-end justify-between">
            <div className="flex items-end gap-2 xl:gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {slides.map(({ movie: thumb }, index) => {                
                return (
                  <button
                    key={thumb.id}
                    onClick={() => goTo(index)}
                    aria-label={`Show ${thumb.title}`}
                    className={`relative flex-shrink-0 overflow-hidden rounded-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group ${
                      index === activeSlideIdx 
                        ? 'w-20 xl:w-24 h-[120px] xl:h-[140px] opacity-100 ring-1 ring-[#01FAFD]/50' 
                        : 'w-16 xl:w-[88px] h-[100px] xl:h-[120px] opacity-40 hover:opacity-70'
                    }`}
                  >
                    <Image
                      src={`https://image.tmdb.org/t/p/w300${thumb.poster_path}`}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    {index === activeSlideIdx && (
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#01FAFD]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE LAYOUT (below md) */}
      <div className="flex md:hidden flex-col w-full min-h-screen bg-[#06080C] relative z-10">
        
        <div className="relative w-full h-[50vh] flex-shrink-0">

          <div className="absolute inset-0 z-10">
            <Image
              src={`https://image.tmdb.org/t/p/w780${movie.poster_path}`}
              alt={title}
              fill
              className="object-cover"
                sizes="(max-width: 768px) 100vw, 45vw"
              referrerPolicy="no-referrer"
            />
          </div>

          {youtubeUrl && (
            <div className="absolute inset-0 z-20 overflow-hidden">
              <iframe
                src={youtubeUrl}
                className="absolute top-1/2 left-1/2"
                style={{
                  width: '250.78vh',
                  height: '100%',
                  transform: 'translate(-50%, -50%)',
                  border: 'none',
                  pointerEvents: 'none',
                }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen={false}
                loading="lazy"
                title={`${title} trailer`}
              />
              <div className="absolute bottom-0 left-0 right-0 z-[25] pointer-events-none" style={{
                height: '80px',
                background: 'linear-gradient(to top, #06080C 0%, transparent 100%)',
              }} />
              <div className="absolute top-0 left-0 right-0 z-[25] pointer-events-none" style={{
                height: '60px',
                background: 'linear-gradient(to bottom, #06080C 0%, transparent 100%)',
              }} />
            </div>
          )}

          <div 
            className={`absolute inset-0 transition-all duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] z-40 ${
              showPoster 
                ? 'opacity-100' 
                : 'opacity-0 pointer-events-none'
            }`}
          >
            <Image
              src={`https://image.tmdb.org/t/p/w780${movie.poster_path}`}
              alt={title}
              fill
              className="object-cover"
                sizes="(max-width: 768px) 100vw, 45vw"
              referrerPolicy="no-referrer"
            />
          </div>

          {!showPoster && youtubeUrl && (
            <button
              onClick={toggleMute}
                aria-label={isMuted ? 'Turn sound on' : 'Turn sound off'}
              className="absolute top-4 right-4 z-[60] w-9 h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/70 hover:text-[#01FAFD] hover:bg-[#01FAFD]/10 hover:border-[#01FAFD]/50 transition-all duration-300"
            >
              {isMuted ? (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              )}
            </button>
          )}

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-[60]">
            <button
              onClick={() => step(-1)}
                aria-label="Previous trailer"
              disabled={slides.length <= 1}
              className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/50 hover:text-[#01FAFD] hover:bg-[#01FAFD]/10 hover:border-[#01FAFD]/50 transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            <div className="px-3 py-1.5 rounded-full bg-black/40 backdrop-blur-md border border-white/10">
              <span className="text-white text-[10px] font-medium tracking-wider">
                {String(activeSlideIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
            </div>
            
            <button
              onClick={() => step(1)}
                aria-label="Next trailer"
              disabled={slides.length <= 1}
              className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md border border-white/10 flex items-center justify-center text-white/50 hover:text-[#01FAFD] hover:bg-[#01FAFD]/10 hover:border-[#01FAFD]/50 transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* BOTTOM: Info Section */}
        <div className="flex-1 w-full bg-[#06080C] flex flex-col px-4 py-4 overflow-y-auto">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#01FAFD]" />
              <span className="text-white/60 text-[10px] font-bold tracking-[0.2em] uppercase">FlixTor</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-white/20 text-[8px] tracking-wider uppercase">Trending</span>
              <div className="w-1 h-1 rounded-full bg-[#01FAFD] animate-pulse ml-1" />
            </div>
          </div>

          <div className={`flex-1 transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] ${
            isTransitioning ? 'opacity-0 translate-y-6' : 'opacity-100 translate-y-0'
          }`}>
            <div className="flex items-center gap-1.5 mb-2 flex-wrap">
              {genres.map((genre, i) => (
                <span key={i} className="px-2 py-0.5 text-[8px] font-medium tracking-[0.1em] uppercase text-[#01FAFD]/70 border border-[#01FAFD]/20 rounded-full bg-[#01FAFD]/5">
                  {genre}
                </span>
              ))}
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white mb-1 tracking-tight leading-[1.1] line-clamp-2">
              {title}
            </h3>

            <div className="flex items-center flex-wrap gap-2 mb-2 text-xs">
              <span className="flex items-center gap-1 text-white/70">
                <svg className="w-3 h-3 text-[#01FAFD] fill-[#01FAFD]" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="font-bold">{movie.vote_average?.toFixed(1)}</span>
              </span>
              <span className="text-white/20">|</span>
              <span className="text-white/40 font-medium">{year}</span>
            </div>
            
            <p className="text-white/40 text-[11px] leading-[1.5] mb-2 line-clamp-2 sm:line-clamp-3">
              {truncate(movie.overview, 100)}
            </p>

            {currentCrew.length > 0 && (
              <div className="mb-2">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-3 h-[1px] bg-[#01FAFD]/50" />
                  <span className="text-[8px] font-medium uppercase tracking-[0.2em] text-white/30">
                    Crew
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                  {currentCrew.slice(0, 3).map((person, index) => (
                    <div key={`${person.id}-${index}`} className="flex items-center gap-2">
                      <div className="relative w-6 h-6 rounded-full overflow-hidden bg-white/5 ring-1 ring-[#01FAFD]/20">
                        {person.profile_path ? (
                          <Image
                            src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                            alt={person.name}
                            fill
                            sizes="32px"
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/30 text-[8px] font-bold">
                            {person.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div>
                        <span className="text-white/70 text-[10px] font-medium block">{person.name}</span>
                        <span className="text-white/25 text-[8px] tracking-wider uppercase">{person.job}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 mt-2">
              <Link 
                href={titleHref(movie, 'movie')}
                className="group inline-flex items-center gap-1.5 px-4 py-2 bg-[#01FAFD] text-[#06080C] rounded-lg font-bold text-[10px] tracking-[0.1em] uppercase hover:bg-[#3FF9FB] transition-all duration-300 shadow-lg shadow-[#01FAFD]/20 flex-1 justify-center"
              >
                View Details
              </Link>
            </div>
          </div>

          {/* Thumbnails */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 mt-3 scrollbar-hide">
            {slides.map(({ movie: thumb }, index) => {              
              return (
                <button
                  key={thumb.id}
                  onClick={() => goTo(index)}
                    aria-label={`Show ${thumb.title}`}
                  className={`relative flex-shrink-0 overflow-hidden rounded-md transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group ${
                    index === activeSlideIdx 
                      ? 'w-12 h-[65px] opacity-100 ring-1 ring-[#01FAFD]/50' 
                      : 'w-10 h-[55px] opacity-40 hover:opacity-70'
                  }`}
                >
                  <Image
                    src={`https://image.tmdb.org/t/p/w300${thumb.poster_path}`}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  {index === activeSlideIdx && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#01FAFD]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="h-8 md:h-5 relative z-10" />

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
}