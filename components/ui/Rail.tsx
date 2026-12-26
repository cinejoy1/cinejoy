'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** A row that scrolls sideways: by swiping, with the keyboard, or with the arrows on larger screens. */
export default function Rail({ label, ordered, children }: {
  label: string;
  /** For rankings: screen readers then announce a numbered list. */
  ordered?: boolean;
  children: React.ReactNode;
}) {
  const List = ordered ? 'ol' : 'ul';
  const track = useRef<HTMLOListElement & HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => setEnds({
      start: element.scrollLeft < 8,
      end: element.scrollLeft + element.clientWidth > element.scrollWidth - 8,
    });
    update();
    element.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      element.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, []);

  const move = (direction: number) => track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.85 });
  const arrow = 'absolute top-[34%] z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-raised text-white shadow-lg transition-colors hover:border-lime hover:text-lime pointer-fine:md:grid';

  return (
    <div className="relative">
      <List ref={track} aria-label={label} className="no-bar -mx-[clamp(1rem,4vw,2.5rem)] flex snap-x scroll-px-[clamp(1rem,4vw,2.5rem)] gap-3.5 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] pt-1 pb-1 md:gap-4.5 [&>li]:shrink-0 [&>li]:snap-start">
        {children}
      </List>
      {!ends.start && <button type="button" aria-label={`${label}: back`} onClick={() => move(-1)} className={`${arrow} -left-3`}><ChevronLeft aria-hidden className="size-5" /></button>}
      {!ends.end && <button type="button" aria-label={`${label}: forward`} onClick={() => move(1)} className={`${arrow} -right-3`}><ChevronRight aria-hidden className="size-5" /></button>}
    </div>
  );
}

/** Width of a poster in a rail. */
export const RAIL_POSTER = 'w-[9.25rem] sm:w-[10.5rem] lg:w-[11.5rem]';
