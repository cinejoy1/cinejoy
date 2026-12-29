'use client';

import { useEffect, useRef, useState } from 'react';
import TmdbImage from '@/components/ui/TmdbImage';
import { ArrowLeft, ArrowRight, Check, RefreshCw, RotateCcw, SearchX } from 'lucide-react';
import { pickTitles, type PickResult } from '@/app/actions';
import SaveButton from '@/components/cards/SaveButton';
import TitleCard from '@/components/cards/TitleCard';
import LoadError from '@/components/LoadError';
import { Button, buttonClass } from '@/components/ui/Button';
import { chipClass } from '@/components/ui/Chip';
import EmptyState from '@/components/ui/EmptyState';
import Rating from '@/components/ui/Rating';
import { Skeleton } from '@/components/ui/Skeleton';
import { yearOf } from '@/lib/format';
import { genreNames } from '@/lib/genres';
import { tmdbImage } from '@/lib/images';
import { titleHref } from '@/lib/links';
import { labelOf, QUESTION_IDS, questionsFor, readAnswers, type Answers, type QuestionId } from '@/lib/match';
import { readSkipped, toSavedTitle, writeSkipped } from '@/lib/saved-titles';
import type { Movie } from '@/lib/tmdb-types';
import { useQuery } from '@/lib/use-query';
import { cn } from '@/lib/utils';

/** TV and movies have separate numbering, so TV ids are kept as negative numbers. */
const codeOf = (title: Movie) => (title.media_type === 'tv' ? -title.id : title.id);

function addressOf(answers: Answers, step: string | number): string {
  const params = new URLSearchParams();
  for (const id of QUESTION_IDS) if (answers[id]) params.set(id, answers[id]);
  params.set('step', String(step));
  return `/match?${params}`;
}

/**
 * The answers and the current step are in the address. The browser's Back button
 * goes to the previous question, and results survive a reload or a visit to a title.
 */
export default function MoviePicker() {
  const params = useQuery();
  const answers = readAnswers((id) => params.get(id));
  const questions = questionsFor(answers);
  const step = params.get('step');
  const heading = useRef<HTMLHeadingElement>(null);
  const go = (next: Answers, to: string | number) => window.history.pushState(null, '', addressOf(next, to));

  // Moves the reading position to the new question, for keyboards and screen readers.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus({ preventScroll: true });
    moved.current = true;
  }, [step]);

  if (step === 'results') return <Results key={JSON.stringify(answers)} answers={answers} go={go} />;

  const index = Math.min(Math.max(Number(step) || 1, 1), questions.length) - 1;
  const question = questions[index];
  const last = index === questions.length - 1;
  const chosen = answers[question.id];
  const forward = (next: Answers) => go(next, last ? 'results' : index + 2);
  const answered = Object.keys(answers).length;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-4">
        <div role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={questions.length} aria-valuenow={index + 1} className="flex h-1.5 flex-1 gap-1.5">
          {questions.map(({ id }, position) => <span key={id} className={cn('flex-1 rounded-full', position <= index ? 'bg-lime' : 'bg-line')} />)}
        </div>
        <p className="text-sm text-soft tabular-nums">{index + 1} of {questions.length}</p>
      </div>

      <h2 ref={heading} tabIndex={-1} className="display mt-8 text-[1.75rem] outline-none md:text-4xl">{question.text}</h2>
      <div role="group" aria-label={question.text} className={cn('mt-6 grid gap-2.5 md:gap-3', question.options.length > 8 ? 'grid-cols-2 sm:grid-cols-3' : question.options.length > 4 ? 'grid-cols-2 max-xs:grid-cols-1 sm:grid-cols-3' : 'sm:grid-cols-2')}>
        {question.options.map(({ value, label, detail }) => (
          <button
            key={value}
            type="button"
            aria-pressed={chosen === value}
            onClick={() => forward(readAnswers((id) => (id === question.id ? value : answers[id])))}
            className={cn(
              'flex min-h-14 flex-col justify-center rounded-box border px-4 py-3 text-left transition-colors md:px-5',
              detail && 'md:min-h-20',
              chosen === value ? 'border-lime bg-lime text-ink' : 'border-line bg-card hover:border-lime hover:bg-raised',
            )}
          >
            <span className="font-semibold">{label}</span>
            {detail && <span className={cn('mt-0.5 text-sm', chosen === value ? 'text-ink/75' : 'text-soft')}>{detail}</span>}
          </button>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-2.5">
        {index > 0 && <Button variant="secondary" onClick={() => go(answers, index)}><ArrowLeft aria-hidden />Back</Button>}
        {chosen
          ? <Button onClick={() => forward(answers)}>{last ? 'Show my picks' : 'Next'}<ArrowRight aria-hidden /></Button>
          : <Button variant="secondary" onClick={() => forward(answers)}>{question.skip}<ArrowRight aria-hidden /></Button>}
        {answered > 0 && !last && <Button variant="ghost" onClick={() => go(answers, 'results')} className="sm:ml-auto">Skip the rest, show picks</Button>}
      </div>
    </div>
  );
}

function Results({ answers, go }: { answers: Answers; go: (answers: Answers, step: string | number) => void }) {
  const [result, setResult] = useState<PickResult | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const questions = questionsFor(answers);

  useEffect(() => {
    let current = true;
    pickTitles(answers, readSkipped())
      .catch(() => null)
      .then((next) => {
        if (!current) return;
        setResult(next);
        setIndex(0);
        setStatus(next ? 'ready' : 'failed');
      });
    return () => { current = false; };
    // This part is mounted again for every new set of answers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const load = () => {
    setStatus('loading');
    setAttempt(attempt + 1);
  };
  const picks = result?.picks || [];
  const pick = picks[index];
  const another = () => {
    writeSkipped([...readSkipped(), codeOf(pick.title)]);
    if (index + 1 < picks.length) setIndex(index + 1);
    else load();
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  };
  const restart = () => {
    writeSkipped([]);
    go({}, 1);
  };

  const edit = (id: QuestionId) => go(answers, questions.findIndex((question) => question.id === id) + 1);
  const saved = pick && toSavedTitle(pick.title);

  return (
    <div className="min-h-[70vh]">
      <div className="mb-7 flex flex-wrap items-center gap-2">
        {questions.map(({ id, skip }) => (
          <button key={id} type="button" onClick={() => edit(id)} aria-label={`Change answer: ${labelOf(id, answers) || skip}`} className={chipClass(false, answers[id] ? 'border-lime/50 text-white' : '')}>
            {labelOf(id, answers) || skip}
          </button>
        ))}
        <Button variant="ghost" size="sm" onClick={restart}><RotateCcw aria-hidden />Start over</Button>
      </div>

      {status === 'loading' && (
        <div role="status" aria-label="Finding titles that fit" className="grid gap-6 md:grid-cols-[18rem_1fr] md:gap-10">
          <Skeleton className="aspect-[2/3] max-md:mx-auto max-md:w-48" />
          <div className="space-y-4 md:pt-6"><Skeleton className="h-12 w-3/4" /><Skeleton className="h-5 w-1/2" /><Skeleton className="h-32" /></div>
        </div>
      )}
      {status === 'failed' && <LoadError message="Your answers are kept. Please try again." onRetry={load} />}
      {status === 'ready' && !pick && (
        <EmptyState Icon={SearchX} title="No more titles for these answers" text="Change an answer above, or start over to see earlier suggestions again.">
          <Button onClick={restart}>Start over</Button>
        </EmptyState>
      )}

      {status === 'ready' && pick && (
        <>
          <article className="relative isolate overflow-hidden rounded-box border border-line bg-card">
            {pick.title.backdrop_path && (
              <>
                <TmdbImage key={pick.title.id} src={tmdbImage(pick.title.backdrop_path, 'w1280')} alt="" fill sizes="(max-width: 1360px) 100vw, 1280px" className="-z-20 object-cover opacity-45" />
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-card via-card/80 to-card/30 md:bg-linear-to-r" />
              </>
            )}
            <div className="grid gap-x-10 gap-y-6 p-5 md:grid-cols-[17rem_1fr] md:p-9">
              <div className="relative aspect-[2/3] overflow-hidden rounded-art ring-1 ring-white/15 max-md:w-40">
                <TmdbImage key={pick.title.id} src={tmdbImage(pick.title.poster_path, 'w500')} alt={`${pick.title.title} poster`} fill sizes="(max-width: 768px) 160px, 272px" className="object-cover" />
              </div>
              <div className="self-center">
                <p className="font-semibold text-lime">Your pick for tonight</p>
                <h2 ref={heading} tabIndex={-1} className="display mt-2 text-[2rem] outline-none md:text-5xl">{pick.title.title}</h2>
                <p className="facts mt-3 text-[0.9375rem] text-white/85">
                  <Rating value={pick.title.vote_average} votes={pick.title.vote_count} />
                  {[pick.title.media_type === 'tv' ? 'TV show' : 'Movie', yearOf(pick.title.release_date), genreNames(pick.title.media_type!, pick.title.genre_ids).slice(0, 3).join(', ')]
                    .filter(Boolean).map((fact) => <span key={fact}>{fact}</span>)}
                </p>
                {pick.title.overview && <p className="mt-4 line-clamp-4 max-w-2xl text-white/80">{pick.title.overview}</p>}
                <h3 className="mt-5 font-semibold">Why this one</h3>
                <ul className="mt-2 space-y-1.5 text-[0.9375rem] text-white/85">
                  {pick.reasons.map((reason) => <li key={reason} className="flex gap-2.5"><Check aria-hidden className="mt-1 size-4 shrink-0 text-lime" />{reason}</li>)}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={titleHref(pick.title)} className={buttonClass()}>View details</a>
                  {saved && <SaveButton key={codeOf(pick.title)} title={saved} look="glass" />}
                  <Button variant="glass" onClick={another}><RefreshCw aria-hidden />Try another</Button>
                </div>
              </div>
            </div>
          </article>
          {result!.ignored.length > 0 && (
            <p role="note" className="mt-4 text-sm text-soft">
              Nothing fitted every answer, so we left out: {result!.ignored.map((id) => labelOf(id, answers)).join(', ')}.
            </p>
          )}
          {picks.length > index + 1 && (
            <section className="mt-11">
              <h2 className="display mb-5 text-xl md:text-2xl">More that fit</h2>
              <ul className="poster-grid">
                {picks.slice(index + 1, index + 7).map(({ title }) => <li key={codeOf(title)}><TitleCard item={title} showType={!answers.type} /></li>)}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
