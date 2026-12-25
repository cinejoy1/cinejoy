import { redirect } from 'next/navigation';
import SearchView from '@/components/SearchView';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Search Movies & TV Shows',
  description: 'Search for movies, TV shows and people, or browse what is popular right now.',
  path: '/search',
  index: false,
});

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100);
  if (query) redirect(`/search/${encodeURIComponent(query)}`);
  return <SearchView query="" />;
}
