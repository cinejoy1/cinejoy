import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import TitleExplorer from '@/components/TitleExplorer';
import { findGenre, GENRE_ALIASES, GENRES } from '@/lib/genres';
import { notFoundMetadata, pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ slug: string }> };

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

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#05050A] to-black text-white pt-24 md:pt-28 pb-16 px-6 md:px-16 lg:px-24">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 text-sm text-gray-400">
          <Link href="/" className="hover:text-red-400 transition">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-red-400">{genre.name}</span>
        </div>
        <TitleExplorer
          genre={genre}
          accent="red"
          heading={
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter mb-3 text-white">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DC2626] to-[#b50000]">{genre.name}</span>{' '}
              {[genre.movie && 'Movies', genre.tv && 'TV Shows'].filter(Boolean).join(' & ')}
            </h1>
          }
        />
      </div>
    </main>
  );
}
