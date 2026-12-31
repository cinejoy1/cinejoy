import AdBanner from '@/components/ads/AdBanner';
import NativeBanner from '@/components/ads/NativeBanner';
import ArticleCard from '@/components/cards/ArticleCard';
import CollectionCard from '@/components/cards/CollectionCard';
import TitleRail from '@/components/cards/TitleRail';
import Faq from '@/components/home/Faq';
import GenreTiles from '@/components/home/GenreTiles';
import HomeHero from '@/components/home/HomeHero';
import PickerPromo from '@/components/home/PickerPromo';
import { ChipLink } from '@/components/ui/Chip';
import SectionHeading from '@/components/ui/SectionHeading';
import { featuredArticles, featuredLists } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { getHomeData } from '@/lib/server/home';
import { SITE_NAME } from '@/lib/site';

// Refreshed at most once a day, for all visitors together.
export const revalidate = 86400;

const TITLE = `${SITE_NAME}: Discover Movies & TV Shows`;
// The name is already in the title, so the "| Cinejoy" ending is left out here.
export const metadata = {
  ...pageMetadata({
    title: TITLE,
    description: 'See trending movies and TV shows, ratings, cast and trailers. Browse by genre, open curated collections, get a suggestion for tonight and keep a watchlist.',
    path: '',
  }),
  title: { absolute: TITLE },
};

// Collections on the homepage, in this order. The first one gets the large card.
const COLLECTIONS = ['leonardo-dicaprio-movies', 'movies-like-shutter-island', 'brad-pitt-movies-tv-shows', 'movies-like-dune', 'movies-like-weapons'];

export default async function HomePage() {
  const { featured, promo, topMovies, trending, popularMovies, topTV, popularTV, newTV, genres } = await getHomeData();
  const collections = COLLECTIONS.map((slug) => featuredLists.find((list) => list.slug === slug)).filter((list) => list !== undefined);
  const year = new Date().getFullYear();

  return (
    <>
      <HomeHero slides={featured} />

      <section aria-labelledby="top-movies" className="wrap section">
        <SectionHeading id="top-movies" title="Top 10 movies this week" text="Ranked by this week’s activity on TMDB." />
        <TitleRail label="Top 10 movies this week" titles={topMovies} type="movie" ranked />
      </section>

      <section aria-labelledby="trending" className="wrap section pt-0">
        <SectionHeading id="trending" title="Trending movies" more={{ href: '/movies?sort=trending', label: 'All trending movies' }} />
        <TitleRail label="Trending movies" titles={trending} type="movie" />
      </section>

      <AdBanner name="home-row-2" count={2} className="wrap section pt-0" />

      <section aria-labelledby="popular-movies" className="wrap section pt-0">
        <SectionHeading id="popular-movies" title="Popular movies" more={{ href: '/movies', label: 'All movies' }} />
        <TitleRail label="Popular movies" titles={popularMovies} type="movie" />
      </section>

      <NativeBanner className="wrap section pt-0" />

      <PickerPromo posters={promo} />

      <section aria-labelledby="top-tv" className="wrap section">
        <SectionHeading id="top-tv" title="Top 10 TV shows this week" text="Ranked by this week’s activity on TMDB." more={{ href: '/tv?sort=trending', label: 'All trending TV shows' }} />
        <TitleRail label="Top 10 TV shows this week" titles={topTV} type="tv" ranked />
      </section>

      <section aria-labelledby="tv" className="wrap section pt-0">
        <SectionHeading id="tv" title="Popular TV shows" more={{ href: '/tv', label: 'All TV shows' }} />
        <TitleRail label="Popular TV shows" titles={popularTV} type="tv" />
      </section>

      <AdBanner name="home-row-5" count={2} className="wrap section pt-0" />

      <section aria-labelledby="new-tv" className="wrap section pt-0">
        <SectionHeading id="new-tv" title="New TV shows" more={{ href: '/tv?sort=newest', label: 'All new TV shows' }} />
        <TitleRail label="New TV shows" titles={newTV} type="tv" />
      </section>

      <section aria-labelledby="collections" className="border-y border-line/60 bg-deep">
        <div className="wrap section">
          <SectionHeading
            id="collections"
            title="Featured collections"
            text="Lists by actor, mood and theme, with a short note on every title."
            more={{ href: '/list', label: 'All collections' }}
          />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {collections.map((list, index) => (
              <div key={list.slug} className={index === 0 ? 'md:col-span-2 md:row-span-2' : ''}><CollectionCard list={list} large={index === 0} /></div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <ChipLink href={`/movies?year=${year}&sort=rating`}>Top rated movies of {year}</ChipLink>
            <ChipLink href="/movies?genre=thriller&sort=rating">Top rated thrillers</ChipLink>
            <ChipLink href="/movies?genre=science-fiction&sort=rating">Top rated sci-fi</ChipLink>
            <ChipLink href="/tv?sort=rating">Top rated TV shows</ChipLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="genres" className="wrap section">
        <SectionHeading id="genres" title="Browse by genre" more={{ href: '/discover', label: 'Discover more' }} />
        <GenreTiles tiles={genres} />
      </section>

      <section aria-labelledby="articles" className="wrap section pt-0">
        <SectionHeading id="articles" title="Latest articles" more={{ href: '/blog', label: 'All articles' }} />
        <div className="grid gap-x-5 gap-y-8 md:grid-cols-3">
          {featuredArticles.slice(0, 3).map((article) => <ArticleCard key={article.slug} article={article} />)}
        </div>
      </section>

      <AdBanner name="home-end" />
      <Faq />
    </>
  );
}
