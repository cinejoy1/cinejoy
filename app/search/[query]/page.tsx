import type { Metadata } from 'next';
import SearchView from '@/components/SearchView';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ query: string }> };

async function readQuery({ params }: Props): Promise<string> {
  const { query } = await params;
  try {
    return decodeURIComponent(query).trim().slice(0, 100);
  } catch {
    // A stray "%" in the address is not valid encoding: search for it as typed.
    return query.slice(0, 100);
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const query = await readQuery(props);
  return pageMetadata({
    title: `Search: ${query}`,
    description: `Movies, TV shows and people matching "${query}".`,
    path: `/search/${encodeURIComponent(query)}`,
    index: false,
  });
}

export default async function SearchResultsPage(props: Props) {
  const query = await readQuery(props);
  return <SearchView key={query} query={query} />;
}
