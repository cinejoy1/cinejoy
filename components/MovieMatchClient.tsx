'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useMotionValue, useTransform, type PanInfo } from 'motion/react';
import { RotateCcw, ChevronRight, Check, Info, X, Plus } from 'lucide-react';
import { matchMovies } from '@/app/actions';
import LoadError from '@/components/LoadError';
import { titleHref } from '@/lib/links';
import { CORE_QUESTIONS, DEEP_QUESTIONS, type Answer, type Question } from '@/lib/match';
import { readSaved, readSkipped, setSaved, toSavedTitle, writeSkipped } from '@/lib/saved-titles';
import type { Movie } from '@/lib/tmdb-types';

type Stage = 'start' | 'questions' | 'matching' | 'completed';

export function MovieMatchClient() {
  const [stage, setStage] = useState<Stage>('start');
  const [allQuestions, setAllQuestions] = useState<Question[]>(CORE_QUESTIONS);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);

  const [movieQueue, setMovieQueue] = useState<Movie[]>([]);
  const [relaxed, setRelaxed] = useState(false);
  const [matches, setMatches] = useState<Movie[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [skippedIds, setSkippedIds] = useState<number[]>([]);
  const [skipCount, setSkipCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState('');
  const isRequesting = useRef(false);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]);
  const opacityLike = useTransform(x, [0, 100], [0, 1]);
  const opacitySkip = useTransform(x, [0, -100], [0, 1]);

  useEffect(() => {
    setSkippedIds(readSkipped());
    setSavedCount(readSaved('watchlist').length);
  }, []);

  // The current answers and skips are passed in, because state set in the same
  // click is not available yet. That is how the last answer used to get lost.
  const loadMatches = async (currentAnswers: Answer[], skipped: number[]) => {
    if (isRequesting.current) return; // A double click must not ask twice.
    isRequesting.current = true;
    setStage('matching');
    setMovieQueue([]);
    setIsLoading(true);
    setFailed(false);
    const saved = readSaved('watchlist').filter((title) => title.media_type === 'movie').map((title) => title.id);
    const result = await matchMovies(currentAnswers, [...skipped, ...saved]).catch(() => null);
    isRequesting.current = false;
    setIsLoading(false);
    if (!result) {
      setFailed(true);
      return;
    }
    setMovieQueue(result.movies);
    setRelaxed(result.relaxed);
    if (result.movies.length === 0) setStage('completed');
  };

  const handleAnswer = (value: string) => {
    const next = [...answers, { id: allQuestions[currentQuestionIndex].id, value }];
    setAnswers(next);
    if (currentQuestionIndex < allQuestions.length - 1) setCurrentQuestionIndex(currentQuestionIndex + 1);
    else loadMatches(next, skippedIds);
  };

  /** Adds three new questions. Returns false when all have been asked. */
  const askMoreQuestions = () => {
    const more = DEEP_QUESTIONS
      .filter(({ id }) => !allQuestions.some((question) => question.id === id))
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    if (more.length === 0) return false;
    setCurrentQuestionIndex(allQuestions.length);
    setAllQuestions([...allQuestions, ...more]);
    setStage('questions');
    return true;
  };

  const handleSkip = () => {
    const movie = movieQueue[0];
    if (!movie) return;
    const skipped = [...skippedIds, movie.id];
    const rest = movieQueue.slice(1);
    setSkippedIds(skipped);
    writeSkipped(skipped);
    setSkipCount(skipCount + 1);
    setMovieQueue(rest);
    x.set(0);
    if ((skipCount + 1) % 3 === 0 && askMoreQuestions()) return;
    if (rest.length === 0) loadMatches(answers, skipped);
  };

  const handleAccept = () => {
    const movie = movieQueue[0];
    const title = toSavedTitle(movie, 'movie');
    x.set(0);
    if (!movie || !title) return;
    if (!setSaved('watchlist', title, true)) {
      setNotice('Your browser did not allow saving this movie.');
      return;
    }
    setNotice('');
    const rest = movieQueue.slice(1);
    setSavedCount(readSaved('watchlist').length);
    setMatches([...matches, movie]);
    setMovieQueue(rest);
    if (rest.length === 0) loadMatches(answers, skippedIds);
  };

  const handleDragEnd = (_event: unknown, info: PanInfo) => {
    if (info.offset.x > 100) handleAccept();
    else if (info.offset.x < -100) handleSkip();
  };

  const resetQuiz = () => {
    setStage('start');
    setAllQuestions(CORE_QUESTIONS);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setMovieQueue([]);
    setMatches([]);
    setSkippedIds([]);
    writeSkipped([]);
    setSkipCount(0);
    setFailed(false);
    setNotice('');
  };

  return (
    <div className="min-h-screen bg-[#06080C] flex flex-col p-4 pt-24 pb-12 overflow-x-hidden relative">
      <div className="w-full max-w-5xl mx-auto flex justify-between items-center mb-4 px-4 z-20 relative">
          {stage === 'matching' && movieQueue.length > 0 ? (
              <div className="flex flex-col sm:flex-row gap-1 sm:gap-4 text-[10px] sm:text-xs text-gray-500 font-mono tracking-widest uppercase">
                  <span>Queue: {movieQueue.length}</span>
                  <span className="hidden sm:inline">|</span>
                  <span>{3 - (skipCount % 3)} skips to next Q</span>
              </div>
          ) : <div />}
          <div className="bg-[#0A0E14] border border-white/10 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg flex items-center gap-3 shadow-lg shrink-0">
             <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">Watchlist</span>
             <span className="font-bold text-white text-lg sm:text-xl">{savedCount}</span>
          </div>
      </div>

      <div className="flex flex-col items-center justify-center flex-1">
        <AnimatePresence mode="wait">
          {stage === 'start' && (
          <motion.div
            key="start"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-xl text-center flex flex-col items-center relative z-10"
          >
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase mb-6 text-white drop-shadow-xl">
              Movie <span className="text-[#01FAFD]">Match</span>
            </h1>
            <p className="text-gray-400 font-mono tracking-widest uppercase mb-12 max-w-sm mx-auto text-sm leading-relaxed">
              Answer a few questions and find the perfect movie to watch tonight.
            </p>
            <button
              onClick={() => setStage('questions')}
              className="group relative flex items-center gap-3 bg-[#01FAFD] text-[#06080C] px-8 py-4 font-bold tracking-widest uppercase rounded-lg overflow-hidden transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-[#01FAFD]/20"
            >
              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300 pointer-events-none" />
              <span>Start Matching</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        {stage === 'questions' && allQuestions[currentQuestionIndex] && (
          <motion.div
            key={`q-${currentQuestionIndex}`}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="w-full max-w-2xl relative z-10"
          >
            <div className="mb-12">
              <div className="flex justify-between items-center mb-4 text-xs font-mono text-gray-500 uppercase tracking-widest">
                <span>Question {currentQuestionIndex + 1} of {allQuestions.length}</span>
                <span>{Math.round((currentQuestionIndex / allQuestions.length) * 100)}%</span>
              </div>
              <div className="w-full bg-[#10151D] h-1 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#01FAFD] transition-all duration-500" 
                  style={{ width: `${(currentQuestionIndex / allQuestions.length) * 100}%` }}
                />
              </div>
            </div>

            <h2 className="text-3xl md:text-4xl font-black uppercase text-center mb-10 text-white tracking-tighter">
              {allQuestions[currentQuestionIndex].text}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allQuestions[currentQuestionIndex].options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(opt.value)}
                  className="bg-[#0A0E14] border-2 border-white/10 p-6 text-center rounded-xl font-bold tracking-widest uppercase transition-all duration-200 hover:border-[#01FAFD] hover:bg-[#01FAFD]/10 active:scale-95 text-sm md:text-base text-gray-200 hover:text-white"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {stage === 'matching' && isLoading && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="status" className="flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-4 border-[#10151D] border-t-[#01FAFD] rounded-full animate-spin" />
            <span className="font-mono text-xs uppercase text-gray-400 tracking-widest">Building your queue...</span>
          </motion.div>
        )}

        {stage === 'matching' && failed && (
          <motion.div key="failed" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <LoadError message="Your answers are kept. Please try again." onRetry={() => loadMatches(answers, skippedIds)} />
          </motion.div>
        )}

        {stage === 'matching' && movieQueue.length > 0 && (
          <motion.div
            key="matching"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full max-w-md flex flex-col items-center relative z-10 flex-1 my-auto justify-center"
          >
             {relaxed && (
               <p className="text-center text-sm text-gray-400 mb-10">
                 Nothing fits every answer, so these are close matches of the same kind.
               </p>
             )}
             <div className="relative w-full max-w-[280px] sm:max-w-[320px] mx-auto min-h-[350px] sm:min-h-[400px] max-h-[50vh] flex items-center justify-center -mt-6">
                {movieQueue[1] && (
                    <div className="absolute w-[80%] aspect-[2/3] max-h-full bg-[#0A0E14] border border-white/5 rounded-2xl scale-95 -mt-6 opacity-50 pointer-events-none" />
                )}
                {movieQueue[2] && (
                    <div className="absolute w-[70%] aspect-[2/3] max-h-full bg-[#0A0E14] border border-white/5 rounded-2xl scale-90 -mt-12 opacity-30 pointer-events-none" />
                )}

                {movieQueue[0] && (
                    <motion.div
                        className="w-[90%] aspect-[2/3] max-h-full absolute cursor-grab active:cursor-grabbing"
                        style={{ x, rotate }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.8}
                        onDragEnd={handleDragEnd}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                        <div className="w-full h-full relative rounded-2xl overflow-hidden bg-[#10151D] border border-white/10 shadow-2xl group">
                            <Image
                                src={`https://image.tmdb.org/t/p/w780${movieQueue[0].poster_path}`}
                                alt={movieQueue[0].title}
                                fill
                                className="object-cover transition-transform duration-500 group-hover:scale-105 select-none pointer-events-none"
                                draggable={false}
                                priority
                            />
                            
                            <motion.div 
                              style={{ opacity: opacityLike }} 
                              className="absolute top-8 left-8 border-4 border-green-500 text-green-500 font-black text-2xl uppercase tracking-widest px-4 py-2 rounded-lg rotate-[-15deg] pointer-events-none bg-black/40 backdrop-blur-sm"
                            >
                                ADD
                            </motion.div>
                            <motion.div 
                              style={{ opacity: opacitySkip }} 
                              className="absolute top-8 right-8 border-4 border-[#01FAFD] text-[#01FAFD] font-black text-2xl uppercase tracking-widest px-4 py-2 rounded-lg rotate-[15deg] pointer-events-none bg-black/40 backdrop-blur-sm"
                            >
                                SKIP
                            </motion.div>

                            <div className="absolute inset-0 bg-gradient-to-t from-[#06080C] via-[#06080C]/40 to-transparent pointer-events-none" />
                            <div className="absolute bottom-0 left-0 right-0 p-6 pointer-events-none">
                                <h3 className="text-2xl font-black uppercase tracking-tighter text-white drop-shadow-md mb-2">{movieQueue[0].title}</h3>
                                <div className="flex flex-wrap gap-2 text-xs font-mono text-gray-300 uppercase tracking-widest">
                                    <span className="bg-black/50 px-2 py-1 rounded backdrop-blur-sm border border-white/10 flex items-center gap-1">
                                        ★ {movieQueue[0].vote_average?.toFixed(1) || 'NR'}
                                    </span>
                                    {movieQueue[0].release_date && (
                                        <span className="bg-black/50 px-2 py-1 rounded backdrop-blur-sm border border-white/10">
                                            {movieQueue[0].release_date.substring(0, 4)}
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-gray-400 mt-4 leading-relaxed hidden sm:block">
                                    {movieQueue[0].overview?.split(' ').slice(0, 10).join(' ')}
                                    {(movieQueue[0].overview?.split(' ').length || 0) > 10 && '...'}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
             </div>

             <div className="flex flex-row items-center justify-center gap-3 sm:gap-4 mt-6 mx-auto w-full max-w-[280px] sm:max-w-full sm:px-4">
                 <button
                    onClick={handleSkip}
                    aria-label="Skip this movie"
                    className="flex w-14 h-14 sm:w-auto sm:flex-1 items-center justify-center gap-2 bg-[#0A0E14] border-2 border-white/10 sm:px-4 py-3 sm:py-4 rounded-xl font-bold tracking-widest uppercase text-gray-400 hover:text-[#01FAFD] hover:border-[#01FAFD]/50 transition-all duration-200 active:scale-95 text-xs sm:text-sm shrink-0"
                 >
                     <X className="w-6 h-6 shrink-0" />
                     <span className="hidden sm:inline">Skip</span>
                 </button>
                 <Link
                    href={titleHref(movieQueue[0], 'movie')}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 bg-[#01FAFD] text-[#06080C] h-14 sm:h-auto sm:py-4 px-2 sm:px-6 rounded-xl font-black tracking-widest uppercase flex items-center justify-center gap-2 transition-transform hover:scale-105 active:scale-95 text-[11px] sm:text-sm whitespace-nowrap shadow-lg shadow-[#01FAFD]/20"
                 >
                     <Info className="w-5 h-5 shrink-0 hidden sm:block" />
                     <span>Details</span>
                 </Link>
                 <button
                    onClick={handleAccept}
                    aria-label="Add this movie to your watchlist"
                    className="flex w-14 h-14 sm:w-auto sm:flex-1 items-center justify-center gap-2 bg-[#0A0E14] border-2 border-white/10 sm:px-4 py-3 sm:py-4 rounded-xl font-bold tracking-widest uppercase text-gray-400 hover:text-green-500 hover:border-green-500 transition-all duration-200 active:scale-95 text-xs sm:text-sm shrink-0"
                 >
                     <Plus className="w-6 h-6 shrink-0" />
                     <span className="hidden sm:inline">Add</span>
                 </button>
             </div>
             {notice && <p role="status" className="mt-4 text-sm text-gray-300 text-center">{notice}</p>}
          </motion.div>
        )}

        {stage === 'completed' && (
          <motion.div
             key="completed"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md text-center flex flex-col items-center relative z-10"
          >
              <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center border border-green-500/50 mb-6">
                  <Check className="w-10 h-10" />
              </div>
              <h2 className="text-4xl font-black uppercase text-white tracking-tighter drop-shadow-lg mb-4">
                  {matches.length > 0 ? 'Match Completed' : 'No More Matches'}
              </h2>
              <div className="text-gray-400 font-mono tracking-widest text-sm uppercase flex flex-col gap-2 bg-[#0A0E14] w-full p-6 pb-6 rounded-xl border border-white/10 mb-8">
                  <div className="flex justify-between border-b border-white/5 pb-2">
                      <span>Questions Answered:</span>
                      <span className="text-white font-bold">{answers.length}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2 pt-2">
                      <span>Movies Saved:</span>
                      <span className="text-white font-bold">{matches.length}</span>
                  </div>
                  <div className="flex justify-between pt-2">
                      <span>Movies Skipped:</span>
                      <span className="text-white font-bold">{skipCount}</span>
                  </div>
              </div>

              {matches.length > 0 && (
                <div className="w-full mb-8">
                  <h3 className="text-xl font-bold uppercase tracking-widest text-white mb-4 text-left">Your Matches</h3>
                  <div className="flex overflow-x-auto gap-4 custom-scrollbar pb-4">
                    {matches.map((movie) => (
                      <Link
                        key={movie.id}
                        href={titleHref(movie, 'movie')}
                        target="_blank"
                        rel="noreferrer"
                        className="w-24 shrink-0 rounded-md overflow-hidden border border-white/10 hover:border-[#01FAFD] transition-colors"
                      >
                        <Image
                            src={`https://image.tmdb.org/t/p/w185${movie.poster_path}`}
                            alt={movie.title}
                            width={96}
                            height={144}
                            className="w-full h-auto object-cover"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <button
                  onClick={resetQuiz}
                  className="flex items-center gap-2 text-[#06080C] bg-[#01FAFD] px-8 py-4 font-bold tracking-widest uppercase rounded-lg hover:bg-[#3FF9FB] transition-colors shadow-lg shadow-[#01FAFD]/20"
              >
                  <RotateCcw className="w-5 h-5" />
                  <span>Take Quiz Again</span>
              </button>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}