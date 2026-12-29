import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

const SECURITY_HEADERS = [
  // No includeSubDomains or preload: a subdomain may belong to a separate service.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // Scripts are not limited here: the ad and analytics scripts load others we do not control.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
];

const DAY = 86400;
const cloudflare = (seconds: number) => ({
  key: 'Cloudflare-CDN-Cache-Control', value: `public, max-age=${seconds}, stale-while-revalidate=${DAY}`,
});

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Stored pages are never used for longer than 180 days, as TMDB's terms require.
  expireTime: 180 * DAY,
  images: {
    // No page uses image resizing: our own pictures are "unoptimized", and TMDB pictures come
    // straight from TMDB (components/ui/TmdbImage.tsx). This only covers old addresses.
    minimumCacheTTL: 31 * DAY,
  },
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      {
        // File names here do not change with their content, so they cannot be kept forever.
        // Next.js itself marks everything in /_next/static as immutable.
        source: '/:folder(img|brand|favicon.ico)/:path*',
        headers: [{ key: 'Cache-Control', value: `public, max-age=${7 * DAY}, stale-while-revalidate=${30 * DAY}` }],
      },
      // Pages hold nothing personal: the watchlist lives in the browser. Vercel stores them by their
      // own "revalidate" time; this header is only for Cloudflare. Browsers always ask again.
      { source: '/((?!api/|_next/|img/|brand/|favicon.ico).*)', headers: [cloudflare(DAY)] },
      // Addresses that end in a TMDB id: one movie, TV show or person.
      { source: '/(.*-\\d+)', headers: [cloudflare(14 * DAY)] },
      { source: '/list/:slug', headers: [cloudflare(14 * DAY)] },
    ];
  },
  async redirects() {
    return [{ source: '/finder', destination: '/search', permanent: true }];
  },
};

export default function config(phase: string): NextConfig {
  if (phase === PHASE_PRODUCTION_BUILD && !process.env.TMDB_API_KEY) {
    throw new Error('TMDB_API_KEY is not set. Add it to .env.local, or to the environment variables on Vercel. See .env.example.');
  }
  return nextConfig;
}
