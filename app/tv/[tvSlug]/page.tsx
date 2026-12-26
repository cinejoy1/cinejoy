import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TitlePage from '@/components/title/TitlePage';
import { yearOf } from '@/lib/format';
import { idFromSlug, titleHref } from '@/lib/links';
import { notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getTVShow } from '@/lib/server/tmdb';

type Props = { params: Promise<{ tvSlug: string }> };

// Built on the first visit, then refreshed at most every six hours.
export const revalidate = 21600;
export function generateStaticParams() {
  return [];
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
