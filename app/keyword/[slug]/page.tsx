import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import NativeBanner from '@/components/ads/NativeBanner';
import TitleBrowser from '@/components/browse/TitleBrowser';
import PageHeader from '@/components/ui/PageHeader';
import type { BrowseScope } from '@/lib/browse';
import { findGenre } from '@/lib/genres';
import { keywordHref, slugText } from '@/lib/links';
import { notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getFirstPages } from '@/lib/server/catalog';
import { findKeyword } from '@/lib/server/keywords';

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

const titleCase = (text: string) => text.replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const keyword = await findKeyword((await params).slug);
  if (!keyword) return notFoundMetadata;
  const name = titleCase(keyword.name);
  return pageMetadata({
    // Some themes, such as "family", are also genres. Their pages need different titles.
    title: findGenre(slugText(keyword.name)) ? `${name} Theme: Movies & TV Shows` : `${name} Movies & TV Shows`,
    description: `Movies and TV shows tagged "${keyword.name}" on TMDB. Filter by genre, year and language to find something to watch.`,
    path: keywordHref(keyword),
  });
}

export default async function KeywordPage({ params }: Props) {
  const keyword = await findKeyword((await params).slug);
  if (!keyword) notFound();
  const name = titleCase(keyword.name);
  const scope: BrowseScope = { type: 'all', keywordId: keyword.id };

  return (
    <div className="wrap">
      <PageHeader
        title={`${name}: movies and TV shows`}
        text={`Titles tagged "${keyword.name}" on TMDB.`}
        crumbs={[{ label: 'Discover', href: '/discover' }, { label: name }]}
      />
      <TitleBrowser key={keyword.id} scope={scope} first={await getFirstPages(scope)} />
      <NativeBanner className="mt-10" />
    </div>
  );
}
