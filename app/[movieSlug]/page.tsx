import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TitlePage from '@/components/title/TitlePage';
import { yearOf } from '@/lib/format';
import { idFromSlug, titleHref } from '@/lib/links';
import { notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getMovie } from '@/lib/server/tmdb';

type Props = { params: Promise<{ movieSlug: string }> };

// Built on the first visit, then refreshed at most every six hours.
export const revalidate = 21600;
export function generateStaticParams() {
  return [];
}

// This route also receives every unknown address, so an address without an id
// (such as "/no-such-page") must end in a real 404.
async function load({ params }: Props) {
  const id = idFromSlug((await params).movieSlug);
  return id ? getMovie(id) : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const details = await load(props);
  if (!details) return notFoundMetadata;
  const movie = details.item;
  const year = yearOf(movie.release_date);
  const name = year ? `${movie.title} (${year})` : movie.title;
  return pageMetadata({
    title: `${name}: Cast, Trailer & Ratings`,
    description: movie.overview || `${name}: cast, crew, trailer, ratings and similar movies.`,
    path: titleHref(movie, 'movie'),
    type: 'video.movie',
    image: movie.poster_path
      ? { url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`, width: 500, height: 750, alt: `${movie.title} poster` }
      : undefined,
  });
}

export default async function MoviePage(props: Props) {
  const details = await load(props);
  if (!details) notFound();
  return <TitlePage key={details.item.id} type="movie" details={details} />;
}
