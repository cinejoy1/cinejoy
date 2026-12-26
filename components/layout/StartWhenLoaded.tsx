'use client';

import { use } from 'react';

/**
 * Lets React start only after the HTML of the page has arrived completely.
 *
 * The React inside Next.js 15.5 has a bug: when it meets a part of the page whose data is still
 * on its way, it can lose its place, report error #418 and build the whole page again. That
 * happened on slow connections. The visitor sees the finished HTML while React waits, so the
 * page looks the same. Try without this file after an upgrade to Next.js 16.
 */
const loaded = typeof document === 'undefined' || document.readyState !== 'loading'
  ? null
  : new Promise<void>((resolve) => {
      document.addEventListener('readystatechange', () => resolve(), { once: true });
    });

export default function StartWhenLoaded({ children }: { children: React.ReactNode }) {
  if (loaded) use(loaded);
  return children;
}
