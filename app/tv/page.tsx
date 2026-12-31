import TitleBrowser from '@/components/browse/TitleBrowser';
import NativeBanner from '@/components/ads/NativeBanner';
import PageHeader from '@/components/ui/PageHeader';
import type { BrowseScope } from '@/lib/browse';
import { pageMetadata } from '@/lib/metadata';
import { getFirstPages } from '@/lib/server/catalog';

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: 'Browse TV Shows by Genre, Year & Rating',
  description: 'Browse popular, trending, top rated and new TV shows. Filter by genre, first air year, rating and language to find your next series.',
  path: '/tv',
});

const SCOPE: BrowseScope = { type: 'tv' };

export default async function TVPage() {
  return (
    <div className="wrap">
      <PageHeader title="TV shows" text="Find your next series by genre, the year it first aired, rating and language." crumbs={[{ label: 'TV Shows' }]} />
      <TitleBrowser scope={SCOPE} first={await getFirstPages(SCOPE)} searchable />
      <NativeBanner className="mt-10" />
    </div>
  );
}
