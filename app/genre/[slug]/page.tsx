import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import NativeBanner from '@/components/ads/NativeBanner';
import TitleBrowser from '@/components/browse/TitleBrowser';
import PageHeader from '@/components/ui/PageHeader';
import type { BrowseScope } from '@/lib/browse';
import { findGenre, GENRE_ALIASES, GENRES } from '@/lib/genres';
import { notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getFirstPages } from '@/lib/server/catalog';

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 86400;

export function generateStaticParams() {
  return GENRES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const genre = findGenre((await params).slug);
  if (!genre) return notFoundMetadata;
  const kinds = [genre.movie && 'Movies', genre.tv && 'TV Shows'].filter(Boolean).join(' & ');
  return pageMetadata({
    title: `${genre.name} ${kinds}`,
    description: `Browse popular, top rated and new ${genre.name} ${kinds.toLowerCase().replace('tv', 'TV')}. Filter by year and language to find something to watch.`,
    path: `/genre/${genre.slug}`,
  });
}

export default async function GenrePage({ params }: Props) {
  const { slug } = await params;
  if (Object.hasOwn(GENRE_ALIASES, slug)) permanentRedirect(`/genre/${GENRE_ALIASES[slug]}`);
  const genre = findGenre(slug);
  if (!genre) notFound();

  const kinds = [genre.movie && 'movies', genre.tv && 'TV shows'].filter(Boolean).join(' and ');
  const scope: BrowseScope = { type: genre.movie && genre.tv ? 'all' : genre.movie ? 'movie' : 'tv', genre };
  return (
    <div className="wrap">
      <PageHeader
        title={`${genre.name} ${kinds}`}
        text={`Popular ${genre.name === 'TV Movie' ? 'TV' : genre.name.toLowerCase().replace('tv', 'TV')} titles first. Change the order, year, rating or language below.`}
        crumbs={[{ label: 'Discover', href: '/discover' }, { label: genre.name }]}
      />
      <TitleBrowser key={genre.slug} scope={scope} first={await getFirstPages(scope)} />
      <NativeBanner className="mt-10" />
    </div>
  );
}
