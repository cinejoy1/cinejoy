import TitleBrowser from '@/components/browse/TitleBrowser';
import NativeBanner from '@/components/ads/NativeBanner';
import PageHeader from '@/components/ui/PageHeader';
import type { BrowseScope } from '@/lib/browse';
import { pageMetadata } from '@/lib/metadata';
import { getFirstPages } from '@/lib/server/catalog';

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: 'Browse Movies by Genre, Year & Rating',
  description: 'Browse popular, trending, top rated and new movies. Filter by genre, release year, rating and language to find something to watch.',
  path: '/movies',
});

const SCOPE: BrowseScope = { type: 'movie' };

export default async function MoviesPage() {
  return (
    <div className="wrap">
      <PageHeader title="Movies" text="Start with what is popular, or narrow it down by genre, year, rating and language." crumbs={[{ label: 'Movies' }]} />
      <TitleBrowser scope={SCOPE} first={await getFirstPages(SCOPE)} searchable />
      <NativeBanner className="mt-10" />
    </div>
  );
}
