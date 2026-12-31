import TitleBrowser from '@/components/browse/TitleBrowser';
import NativeBanner from '@/components/ads/NativeBanner';
import GenreTiles from '@/components/home/GenreTiles';
import { ChipLink } from '@/components/ui/Chip';
import PageHeader from '@/components/ui/PageHeader';
import SectionHeading from '@/components/ui/SectionHeading';
import type { BrowseScope } from '@/lib/browse';
import { GENRES } from '@/lib/genres';
import { pageMetadata } from '@/lib/metadata';
import { getFirstPages } from '@/lib/server/catalog';
import { getGenreTiles } from '@/lib/server/home';

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: 'Discover Movies & TV Shows by Genre and Theme',
  description: 'Explore movies and TV shows side by side: all genres, themes such as time travel and heists, and filters for year, rating and language.',
  path: '/discover',
});

const SCOPE: BrowseScope = { type: 'all' };

// Existing theme pages. Each name is a TMDB keyword.
const THEMES = [
  ['Time travel', 'time-travel'], ['Heist', 'heist'], ['Based on a true story', 'based-on-true-story'], ['Time loop', 'time-loop'],
  ['Serial killer', 'serial-killer'], ['Coming of age', 'coming-of-age'], ['Post-apocalyptic', 'post-apocalyptic'], ['Haunted house', 'haunted-house'],
  ['Artificial intelligence', 'artificial-intelligence'], ['Revenge', 'revenge'], ['Survival', 'survival'], ['Superhero', 'superhero'],
];

export default async function DiscoverPage() {
  const [first, tiles] = await Promise.all([getFirstPages(SCOPE), getGenreTiles()]);
  const shown = new Set(tiles.map(({ genre }) => genre.slug));
  return (
    <div className="wrap">
      <PageHeader title="Discover" text="Pick a genre or a theme, or browse movies and TV shows side by side." crumbs={[{ label: 'Discover' }]} />

      <section aria-labelledby="genres">
        <SectionHeading id="genres" title="Genres" />
        <GenreTiles tiles={tiles} />
        <div className="mt-4 flex flex-wrap gap-2">
          {GENRES.filter(({ slug }) => !shown.has(slug)).map(({ slug, name }) => <ChipLink key={slug} href={`/genre/${slug}`}>{name}</ChipLink>)}
        </div>
      </section>

      <section aria-labelledby="themes" className="section">
        <SectionHeading id="themes" title="Themes" text="Titles that share a subject, whatever their genre." />
        <div className="flex flex-wrap gap-2">
          {THEMES.map(([name, slug]) => <ChipLink key={slug} href={`/keyword/${slug}`}>{name}</ChipLink>)}
        </div>
      </section>

      <section aria-labelledby="everything">
        <SectionHeading id="everything" title="Movies and TV shows" />
        <TitleBrowser scope={SCOPE} first={first} />
      </section>

      <NativeBanner className="mt-10" />
    </div>
  );
}
