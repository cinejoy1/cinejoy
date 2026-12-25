import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

const SECURITY_HEADERS = [
  // No includeSubDomains or preload: play.flixtor.plus is a separate service.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // Scripts are not limited here: the ad and analytics scripts load others we do not control.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'image.tmdb.org', port: '', pathname: '/t/p/**' },
    ],
    // A TMDB image address always shows the same picture, so resized copies can be kept.
    minimumCacheTTL: 31 * 24 * 3600,
  },
  transpilePackages: ['motion'],
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      {
        // File names here do not change with their content, so they cannot be kept forever.
        source: '/img/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
      },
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
