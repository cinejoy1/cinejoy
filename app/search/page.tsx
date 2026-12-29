import SearchView from '@/components/search/SearchView';
import { pageMetadata } from '@/lib/metadata';
import { getFirstPages } from '@/lib/server/catalog';

export const revalidate = 43200;

export const metadata = pageMetadata({
  title: 'Search Movies, TV Shows & People',
  description: 'Search for movies, TV shows, people, collections and articles, or browse what is popular right now.',
  path: '/search',
  index: false,
});

export default async function SearchPage() {
  return <SearchView query="" hits={[]} first={await getFirstPages({ type: 'all' })} />;
}
