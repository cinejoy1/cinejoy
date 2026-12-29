import type { Metadata } from 'next';
import SearchView from '@/components/search/SearchView';
import { contentIndex } from '@/lib/content';
import { searchContent } from '@/lib/content-search';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ query: string }> };

// Built on the first visit to a search, then reused for a day.
export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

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
    description: `Movies, TV shows, people, collections and articles matching "${query}".`,
    path: `/search/${encodeURIComponent(query)}`,
    index: false,
  });
}

export default async function SearchResultsPage(props: Props) {
  const query = await readQuery(props);
  // The search texts stay on the server.
  const hits = searchContent(contentIndex, query).map(({ kind, title, href, image, detail }) => ({ kind, title, href, image, detail }));
  return <SearchView key={query} query={query} hits={hits} />;
}
