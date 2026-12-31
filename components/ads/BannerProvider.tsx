'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AdsterraAd } from '@/components/AdsterraAd';
import { BannerContext, type BannerProps } from '@/components/ads/AdBanner';
import { ADS } from '@/lib/ads';
import { cn } from '@/lib/utils';

type Result = 'waiting' | 'shown' | 'empty';

const CHECK_MS = 500;
/** Checks after the frame has finished loading, and in total, before a banner counts as empty. */
const QUIET_CHECKS = 12;
const MAX_CHECKS = 50;

// Banners that stayed empty in this tab, for each address, and where the visitor was when leaving it.
// The Back button then finds the page at the same height and place.
const STORE = 'cinejoy:empty-ads';
const KEEP = 20;
type Visits = Record<string, { names: string[]; y: number }>;
const address = () => window.location.pathname + window.location.search;
/** True after the first page of this document was left, without a new page load. */
let moved = false;

function readVisits(): Visits {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) || '{}');
  } catch {
    return {};
  }
}

function storeVisit(names: string[], y: number) {
  try {
    const others = Object.entries(readVisits()).filter(([key]) => key !== address()).slice(1 - KEEP);
    sessionStorage.setItem(STORE, JSON.stringify(Object.fromEntries([...others, [address(), { names, y }]])));
  } catch {
    // Not kept: the banner is only tried again.
  }
}

const storedNames = () => readVisits()[address()]?.names || [];
const cameBack = () => (performance.getEntriesByType('navigation') as PerformanceNavigationTiming[])[0]?.type === 'back_forward';

// The same width as "lg:" in the class names.
const WIDE = '(min-width: 64rem)';
const onWidth = (changed: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};

/** Watches an ad's frame and reports once whether an ad has come. */
function useAdFrame(load: boolean, onResult: (result: Result) => void) {
  const frame = useRef<HTMLIFrameElement>(null);
  const report = useRef(onResult);
  useEffect(() => { report.current = onResult; });

  useEffect(() => {
    if (!load) return;
    let checks = 0;
    let quiet = 0;
    const timer = setInterval(() => {
      const page = frame.current?.contentDocument;
      // Without access, the ad has replaced the frame by its own page.
      const filled = !page || [...page.body?.children || []].some((part) => (part as HTMLElement).offsetWidth > 1 && (part as HTMLElement).offsetHeight > 1);
      const failed = page?.documentElement?.dataset.failed !== undefined;
      checks += 1;
      if (page?.readyState === 'complete') quiet += 1;
      if (!filled && !failed && quiet < QUIET_CHECKS && checks < MAX_CHECKS) return;
      clearInterval(timer);
      report.current(filled ? 'shown' : 'empty');
    }, CHECK_MS);
    return () => clearInterval(timer);
  }, [load]);

  return frame;
}

interface UnitProps {
  load: boolean;
  result: Result;
  onResult: (result: Result) => void;
  className?: string;
}

/** One card with one banner. It has its full size from the start, so nothing moves when the ad arrives. */
function Unit({ load, result, onResult, className }: UnitProps) {
  const frame = useAdFrame(load, onResult);
  return (
    // On the narrowest phones the side padding goes, so the banner keeps its real 300 pixels.
    <div className={cn('w-80 shrink-0 rounded-box border border-line bg-card p-[9px] transition-opacity duration-300 max-[359px]:w-[302px] max-[359px]:px-0', result === 'empty' && 'opacity-0', className)}>
      <p className="mb-1.5 text-xs text-mute max-[359px]:pl-3">Advertisement</p>
      <div className="relative h-[250px] w-[300px]">
        {result !== 'shown' && <div aria-hidden className={cn('absolute inset-0 bg-raised', load && result === 'waiting' && 'animate-shimmer')} />}
        {load && result !== 'empty' && <AdsterraAd ref={frame} className="absolute inset-0" />}
      </div>
    </div>
  );
}

/**
 * A place for one or two ads. They load shortly before it comes into view. When there is no ad, the
 * place is given back as soon as it is outside the screen. "used" is the number of ads shown now.
 */
function useSlot(name: string, used: number, ahead = 400) {
  const slot = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [results, setResults] = useState<Result[]>(['waiting', 'waiting']);
  /** The results that the layout already follows. */
  const [settled, setSettled] = useState<Result[]>(['waiting', 'waiting']);

  const gone = settled.slice(0, used).every((result) => result === 'empty');
  const pending = results.slice(0, used).some((result, index) => result === 'empty' && settled[index] !== 'empty');

  useLayoutEffect(() => {
    const visit = readVisits()[address()];
    if (visit?.names.includes(name) && slot.current && (moved || cameBack())) {
      slot.current.hidden = true;
      setSettled(['empty', 'empty']);
      if (!moved) window.scrollTo({ top: visit.y, behavior: 'instant' });
    }
    return () => { moved = true; };
  }, [name]);

  useEffect(() => {
    if (!gone) return;
    const leave = () => storeVisit(storedNames(), window.scrollY);
    window.addEventListener('pagehide', leave);
    return () => window.removeEventListener('pagehide', leave);
  }, [gone]);

  useEffect(() => {
    if (near || gone || !slot.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setNear(true);
    }, { rootMargin: `${ahead}px 0px` });
    observer.observe(slot.current);
    return () => observer.disconnect();
  }, [near, gone, ahead]);

  useEffect(() => {
    if (!pending || !slot.current) return;
    const element = slot.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return;
      observer.disconnect();
      if (results.slice(0, used).every((result) => result === 'empty')) {
        const above = entry.boundingClientRect.top < 0;
        const before = document.documentElement.scrollHeight;
        element.hidden = true;
        // Browsers keep the reader's place themselves when something above it goes. Safari does not.
        if (above && !CSS.supports('overflow-anchor', 'auto')) {
          window.scrollBy({ top: document.documentElement.scrollHeight - before, behavior: 'instant' });
        }
        storeVisit([...new Set([...storedNames(), name])], window.scrollY);
      }
      setSettled(results);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [pending, results, used, name]);

  const report = (index: number) => (result: Result) => {
    if (result === 'shown' && storedNames().includes(name)) storeVisit(storedNames().filter((entry) => entry !== name), window.scrollY);
    setResults((all) => all.map((old, place) => (place === index ? result : old)));
  };
  return { slot, near, results, settled, gone, report };
}

function Banner({ name, count = 1, className }: BannerProps) {
  const wide = useSyncExternalStore(onWidth, () => window.matchMedia(WIDE).matches, () => false);
  const used = wide ? count : 1;
  const { slot, near, results, settled, gone, report } = useSlot(name, used);

  if (!ADS.banner.on) return null;
  return (
    <aside ref={slot} aria-label="Advertisement" data-no-popunder hidden={gone} className={cn('flex justify-center gap-5 contain-inline-size', className)}>
      {Array.from({ length: count }, (_, index) => (
        <Unit
          key={index}
          load={near && index < used}
          result={results[index]}
          onResult={report(index)}
          className={cn(index > 0 && 'max-lg:hidden', settled[index] === 'empty' && 'hidden')}
        />
      ))}
    </aside>
  );
}

// The native ad has a page of its own inside a frame. Its script then runs exactly once for each page
// a visitor opens, also when Next.js changes the page without loading it, and its styles stay inside.
// The container comes before the script, and the frame always gets the height of the ad.
const NATIVE_PAGE = `<!DOCTYPE html>
<html>
  <head>
    <base target="_blank">
    <style>
      html { color-scheme: dark; }
      body { margin: 0; overflow: hidden; display: flow-root; color: #fff; font-family: system-ui, sans-serif; }
      * { box-sizing: border-box; max-width: 100%; }
    </style>
  </head>
  <body>
    <div id="${ADS.native.container}"></div>
    <script>
      new ResizeObserver(function () {
        frameElement.style.height = Math.ceil(document.body.getBoundingClientRect().height) + 'px';
      }).observe(document.body);
    </script>
    <script async fetchpriority="high" data-cfasync="false" src="${ADS.native.src}" onerror="document.documentElement.dataset.failed = ''"></script>
  </body>
</html>`;

function Native({ className }: { className?: string }) {
  // Its height is only known when it has arrived, so it starts earlier than the banners.
  const { slot, near, results: [result], gone, report } = useSlot('native', 1, 800);
  const frame = useAdFrame(near, report(0));

  if (!ADS.native.on) return null;
  return (
    <aside ref={slot} aria-label="Advertisement" data-no-popunder hidden={gone} className={className}>
      <div className={cn('rounded-box border border-line bg-card p-3 transition-opacity duration-300 md:p-4', result === 'empty' && 'opacity-0')}>
        <p className="mb-2 text-xs text-mute">Advertisement</p>
        <div className="relative min-h-[250px]">
          {result !== 'shown' && <div aria-hidden className={cn('absolute inset-0 rounded-ctl bg-raised', near && result === 'waiting' && 'animate-shimmer')} />}
          {near && result !== 'empty' && <iframe ref={frame} title="Advertisement" srcDoc={NATIVE_PAGE} className="relative block h-0 w-full border-0" />}
        </div>
      </div>
    </aside>
  );
}

const BANNERS = { Banner, Native };

/** Gives every AdBanner and NativeBanner inside it the code above. */
export default function BannerProvider({ children }: { children: React.ReactNode }) {
  return <BannerContext value={BANNERS}>{children}</BannerContext>;
}
