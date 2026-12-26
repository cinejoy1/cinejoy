import { redirect } from 'next/navigation';
import SearchView from '@/components/search/SearchView';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Search Movies, TV Shows & People',
  description: 'Search for movies, TV shows, people, collections and articles, or browse what is popular right now.',
  path: '/search',
  index: false,
});

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100);
  if (query) redirect(`/search/${encodeURIComponent(query)}`);
  return <SearchView query="" hits={[]} />;
}
