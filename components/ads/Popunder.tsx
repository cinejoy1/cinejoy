'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ADS, isQuietPage } from '@/lib/ads';

const { on, directLink, intervalMs } = ADS.popunder;
const STORE = 'cinejoy:popunder';

/** Clicks here never open an ad. A link that opens its own tab would be stopped by the browser. */
const QUIET_PLACES = 'input, textarea, select, label, form, nav, dialog, [role="menu"], [data-no-popunder], a[target="_blank"]';

// Used when the browser blocks localStorage.
let memory = 0;

function lastOpened(): number {
  try {
    return Math.max(memory, Number(localStorage.getItem(STORE)) || 0);
  } catch {
    return memory;
  }
}

function remember(time: number) {
  memory = time;
  try {
    localStorage.setItem(STORE, String(time));
  } catch {
    // Blocked: "memory" is enough until the next page load.
  }
}

/** Only looks at the click. It never stops it, so links and buttons do what they always do. */
function onClick(event: MouseEvent) {
  // "detail" is 0 for a click made with the keyboard. With Ctrl or Shift the visitor opens a tab.
  if (!event.isTrusted || event.button !== 0 || event.detail === 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const place = event.target;
  // Header, menus, footer and the ads' own windows are all outside the main part of the page.
  if (!(place instanceof Element) || !place.closest('#main-content') || place.closest(QUIET_PLACES)) return;
  const now = Date.now();
  // The difference is negative after the clock was set back.
  if (Math.abs(now - lastOpened()) < intervalMs) return;
  remember(now);
  window.open(directLink, '_blank', 'noopener');
}

export default function Popunder() {
  const pathname = usePathname();
  const active = on && directLink.startsWith('https://') && !isQuietPage(pathname);

  useEffect(() => {
    if (!active) return;
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [active]);

  return null;
}
