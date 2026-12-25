import Link from 'next/link';
import { AdsterraAd } from '@/components/AdsterraAd';
import { Hero } from '@/components/Hero';
import HeroTrailerStage from '@/components/HeroTrailerStage';
import { InfiniteMovieRows } from '@/components/InfiniteMovieRows';
import TrendingCarousel from '@/components/TrendingCarousel';
import { pageMetadata } from '@/lib/metadata';
import { getHomeData } from '@/lib/server/home';

const AD_KEY_300x250 = '8162f7b8c34974f34a974b6e7ecfc56c';

// Refreshed at most once an hour, for all visitors together.
export const revalidate = 3600;

const metadataBase = pageMetadata({
  title: 'FlixTor: Discover Movies & TV Shows',
  description: 'See trending movies and TV shows, ratings, cast and trailers. Browse by genre, get a suggestion for tonight and keep a watchlist.',
  path: '',
});
// The name is already in the title, so the "| FlixTor" ending is left out here.
export const metadata = { ...metadataBase, title: { absolute: 'FlixTor: Discover Movies & TV Shows' } };

const FAQ = [
  {
    q: 'What is FlixTor?',
    a: 'FlixTor is a movie and TV guide. You can look up titles, ratings, cast and crew, watch trailers, read articles and lists, and get suggestions for what to watch next.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. There is no registration, and nothing on the site asks you to create an account.',
  },
  {
    q: 'Does it cost anything to use FlixTor?',
    a: 'No. Browsing FlixTor is free. The site shows advertising.',
  },
  {
    q: 'Where do the movie details and ratings come from?',
    a: 'From The Movie Database (TMDB). This product uses the TMDB API but is not endorsed or certified by TMDB.',
  },
  {
    q: 'Where is my watchlist saved?',
    a: 'In the browser you are using, on your own device. It is not sent to us, and it disappears if you clear your browser data or switch to another device.',
  },
  {
    q: 'How do I find something to watch?',
    a: 'Use the search at the top, browse by genre, year or language, open one of our lists, or answer the questions in Movie Match.',
  },
  {
    q: 'Is there a FlixTor app?',
    a: 'No. FlixTor is a website and works in the browser on phones, tablets and computers.',
  },
];

export default async function HomePage() {
  const { featured, rows } = await getHomeData();

  return (
    <main className="w-full min-h-screen bg-[#06080C] relative overflow-x-hidden flex flex-col items-center justify-start selection:bg-[#01FAFD] selection:text-[#06080C]">
      <h1 className="sr-only">FlixTor: Discover Movies & TV Shows</h1>

      {/* Pattern Squares Background */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(1, 250, 253, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(1, 250, 253, 0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <Hero slides={featured.slice(0, 5)} />

      <section className="relative z-20 bg-transparent pb-16 w-full">
        <InfiniteMovieRows rows={rows} />
      </section>

      <HeroTrailerStage slides={featured} />

      <div className="w-full my-6 py-4">
        <div className="flex justify-center px-4">
          <div className="bg-gradient-to-r from-[#0A0E14] to-[#06080C] rounded-xl border border-[#1a2230] p-3">
            <AdsterraAd adKey={AD_KEY_300x250} width={300} height={250} />
          </div>
        </div>
      </div>

      <TrendingCarousel movies={rows.trending.slice(0, 8)} />

      <section className="relative z-20 w-full px-4 sm:px-6 md:px-12 lg:px-16 py-20 border-t border-white/5 bg-[#06080C]">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <div className="mb-12 max-w-3xl">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-4 leading-tight">
              Discover Movies & TV Shows on <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3FF9FB] to-[#01D4D7]">FlixTor</span>
            </h2>
            <p className="text-gray-400 text-base sm:text-lg leading-relaxed">
              FlixTor helps you decide what to watch. Browse movies and TV shows by genre, year and rating, see who is in them, watch trailers and keep a watchlist. No account needed.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <div className="rounded-2xl bg-white/[0.02] border border-white/5 p-6 hover:border-[#01FAFD]/30 transition-colors">
              <h3 className="text-[#01FAFD] font-bold text-lg mb-2">Real Ratings</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Scores, cast, crew and release dates come from The Movie Database (TMDB), a community-built film and TV database.</p>
            </div>
            <div className="rounded-2xl bg-white/[0.02] border border-white/5 p-6 hover:border-[#01FAFD]/30 transition-colors">
              <h3 className="text-[#01FAFD] font-bold text-lg mb-2">Movie Match</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Answer a few quick questions about your mood and get movie suggestions that fit the evening.</p>
            </div>
            <div className="rounded-2xl bg-white/[0.02] border border-white/5 p-6 hover:border-[#01FAFD]/30 transition-colors">
              <h3 className="text-[#01FAFD] font-bold text-lg mb-2">Your Watchlist</h3>
              <p className="text-gray-400 text-sm leading-relaxed">Save movies and shows for later. Your lists stay in your own browser, so there is nothing to sign up for.</p>
            </div>
          </div>

          {/* Genre Links */}
          <div className="mb-16">
            <h3 className="text-xl font-bold text-white mb-5">Explore by Genre on FlixTor</h3>
            <div className="flex flex-wrap gap-3">
              {[
                ["Action", "/genre/action"], ["Comedy", "/genre/comedy"], ["Horror", "/genre/horror"],
                ["Drama", "/genre/drama"], ["Romance", "/genre/romance"], ["Sci-Fi", "/genre/science-fiction"],
                ["Thriller", "/genre/thriller"], ["Animation", "/genre/animation"], ["Documentary", "/genre/documentary"],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-gray-300 transition-all hover:scale-105 hover:border-[#01FAFD]/50 hover:bg-[#01FAFD]/10 hover:text-[#01FAFD]"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Interactive SEO FAQ Accordion */}
          <div className="border-t border-white/10 pt-12 max-w-4xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-8">
              Frequently Asked Questions about <span className="text-[#01FAFD]">FlixTor</span>
            </h2>

            <div className="flex flex-col gap-3">
              {FAQ.map((item, index) => (
                <details
                  key={index}
                  className="group rounded-xl border border-white/5 bg-white/[0.02] overflow-hidden transition-all duration-300 open:bg-white/[0.04] open:border-[#01FAFD]/30"
                >
                  <summary className="flex cursor-pointer items-center justify-between p-5 text-white font-semibold hover:text-[#01FAFD] transition-colors [&::-webkit-details-marker]:hidden">
                    <span className="pr-4">{item.q}</span>
                    {/* Custom Plus/Minus Icon using CSS rotation */}
                    <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/5 group-open:bg-[#01FAFD]/20">
                      <span className="absolute h-3 w-0.5 bg-white group-open:bg-[#01FAFD] transition-transform group-open:rotate-90 group-open:opacity-0" />
                      <span className="absolute w-3 h-0.5 bg-white group-open:bg-[#01FAFD]" />
                    </span>
                  </summary>
                  <div className="px-5 pb-5 pt-0 text-sm text-gray-400 leading-relaxed">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}
