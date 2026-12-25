import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import TitleExplorer from '@/components/TitleExplorer';
import { findGenre } from '@/lib/genres';
import { keywordHref, slugText } from '@/lib/links';
import { notFoundMetadata, pageMetadata } from '@/lib/metadata';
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

  return (
    <main className="min-h-screen bg-[#06080C] text-[#F3F4F6] selection:bg-[#01FAFD] selection:text-[#06080C] pt-28 md:pt-32 pb-24 px-6 md:px-16 lg:px-24">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 text-sm text-gray-400">
          <Link href="/" className="hover:text-[#01FAFD] transition">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-[#01FAFD]">Keyword: {name}</span>
        </div>
        <TitleExplorer
          keywordId={keyword.id}
          heading={
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter mb-3 text-white">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3FF9FB] via-[#01FAFD] to-[#01D4D7]">{name}</span>{' '}
              Movies & TV Shows
            </h1>
          }
        />
      </div>
    </main>
  );
}
