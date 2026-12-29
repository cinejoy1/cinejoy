import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import TitlePage from '@/components/title/TitlePage';
import { yearOf } from '@/lib/format';
import { idFromSlug, slugify, titleHref } from '@/lib/links';
import { notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getMovie, getTitles } from '@/lib/server/tmdb';

type Props = { params: Promise<{ movieSlug: string }> };

// This week's trending titles are built in advance, all others on their first visit.
// A page is then renewed at most every 14 days. An unknown id is stored as a 404 in the same way.
export const revalidate = 1209600;
export async function generateStaticParams() {
  const trending = await getTitles('movie', 'trending/movie/week').catch(() => []);
  return trending.map(({ id, title }) => ({ movieSlug: slugify(title, id) }));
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
  // One address per title: a wrong name before the id leads to the right one.
  const href = titleHref(details.item, 'movie');
  if (href !== `/${(await props.params).movieSlug}`) permanentRedirect(href);
  return <TitlePage key={details.item.id} type="movie" details={details} />;
}
