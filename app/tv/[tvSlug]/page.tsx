import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TitlePage from '@/components/title/TitlePage';
import { yearOf } from '@/lib/format';
import { idFromSlug, slugify, titleHref } from '@/lib/links';
import { notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getTVShow, getTitles } from '@/lib/server/tmdb';

type Props = { params: Promise<{ tvSlug: string }> };

// This week's trending titles are built in advance, all others on their first visit.
// A page is then renewed at most once a week. An unknown id is stored as a 404 in the same way.
export const revalidate = 604800;
export async function generateStaticParams() {
  const trending = await getTitles('tv', 'trending/tv/week').catch(() => []);
  return trending.map(({ id, title }) => ({ tvSlug: slugify(title, id) }));
}

async function load({ params }: Props) {
  const id = idFromSlug((await params).tvSlug);
  return id ? getTVShow(id) : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const details = await load(props);
  if (!details) return notFoundMetadata;
  const show = details.item;
  const year = yearOf(show.first_air_date);
  const name = year ? `${show.name} (${year})` : show.name;
  return pageMetadata({
    title: `${name}: Seasons, Cast & Ratings`,
    description: show.overview || `${name}: seasons, episodes, cast, trailer, ratings and similar shows.`,
    path: titleHref(show, 'tv'),
    type: 'video.tv_show',
    image: show.poster_path
      ? { url: `https://image.tmdb.org/t/p/w500${show.poster_path}`, width: 500, height: 750, alt: `${show.name} poster` }
      : undefined,
  });
}

export default async function TVShowPage(props: Props) {
  const details = await load(props);
  if (!details) notFound();
  return <TitlePage key={details.item.id} type="tv" details={details} />;
}
