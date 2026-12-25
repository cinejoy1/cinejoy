import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Film, ListChecks, Tv } from 'lucide-react';
import { AdsterraAd } from '@/components/AdsterraAd';
import JsonLd from '@/components/JsonLd';
import ListEntries, { type ListEntry } from '@/components/ListEntries';
import { articles } from '@/lib/articles';
import { titleHref } from '@/lib/links';
import { movieLists } from '@/lib/lists';
import { breadcrumbs, notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getTitleSummary, mapInBatches } from '@/lib/server/tmdb';
import { SITE_URL } from '@/lib/site';

const AD_KEY_300x250 = '8162f7b8c34974f34a974b6e7ecfc56c';

type Props = { params: Promise<{ slug: string }> };

// Built on the first visit, then refreshed at most once a day.
export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

async function findList({ params }: Props) {
  const { slug } = await params;
  return movieLists.find((entry) => entry.slug === slug);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const list = await findList(props);
  if (!list) return notFoundMetadata;
  return pageMetadata({
    title: list.metaTitle.replace(/\s*[|–-]\s*FlixTor\s*$/i, ''),
    description: list.metaDescription,
    path: `/list/${list.slug}`,
    image: { url: list.coverImage, alt: list.title },
  });
}

export default async function ListPage(props: Props) {
  const list = await findList(props);
  if (!list) notFound();

  const loaded = await mapInBatches(list.movies, async ({ id, type, note, basis }): Promise<ListEntry | null> => {
    const title = await getTitleSummary(type || 'movie', id);
    if (!title) console.warn(`List "${list.slug}": TMDB has no ${type || 'movie'} ${id}`);
    return title && { note, title, basis };
  });
  const entries = loaded.filter((entry) => entry !== null);
  // "21 movies like X" does not count X itself.
  const counted = entries.filter((entry) => !entry.basis);
  const tvCount = counted.filter(({ title }) => title.media_type === 'tv').length;
  const movieCount = counted.length - tvCount;

  const relatedLists = movieLists.filter((entry) => entry.id !== list.id).slice(0, 4);
  const relatedArticles = articles.filter((article) =>
    article.keywords.some((keyword) =>
      list.keywords.some((listKeyword) =>
        listKeyword.toLowerCase().includes(keyword.toLowerCase()) ||
        keyword.toLowerCase().includes(listKeyword.toLowerCase()),
      ),
    ),
  ).slice(0, 3);

  return (
    <>
      <JsonLd data={breadcrumbs({ name: 'Lists', path: '/list' }, { name: list.title, path: `/list/${list.slug}` })} />
      <JsonLd
        data={{
          '@type': 'ItemList',
          name: list.title,
          numberOfItems: entries.length,
          itemListElement: entries.map(({ title }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: title.title,
            url: `${SITE_URL}${titleHref(title)}`,
          })),
        }}
      />

      <div className="min-h-screen bg-[#06080C] text-white selection:bg-[#01FAFD] selection:text-[#06080C]">
        {/* Hero Section */}
        <div className="relative w-full h-[50vh] sm:h-[60vh] md:h-[70vh] lg:h-[80vh] min-h-[400px] sm:min-h-[450px] md:min-h-[550px] overflow-hidden">
          <div className="absolute inset-0 z-0">
            <Image
              src={list.coverImage}
              alt={list.title}
              fill
              className="object-cover scale-105"
              priority
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#06080C] via-[#06080C]/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#06080C]/80 via-[#06080C]/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-l from-[#06080C]/40 via-transparent to-transparent" />
          </div>

          <div className="absolute inset-0 z-0 pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-48 h-48 sm:w-64 sm:h-64 md:w-96 md:h-96 bg-[#01FAFD]/15 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-40 h-40 sm:w-56 sm:h-56 md:w-80 md:h-80 bg-[#01D4D7]/10 rounded-full blur-3xl animate-pulse delay-1000" />
          </div>

          <div className="absolute bottom-0 left-0 w-full px-4 sm:px-6 md:px-16 lg:px-24 pb-8 sm:pb-8 md:pb-12 z-10">
            <div className="max-w-7xl mx-auto">
              <Link
                href="/list"
                className="inline-flex items-center text-xs font-mono uppercase tracking-widest text-gray-300 hover:text-white transition-colors mb-4 sm:mb-6 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> All Lists
              </Link>

              <header className="space-y-3 sm:space-y-4">
                <div className="flex flex-wrap gap-2">
                  {list.keywords?.slice(0, 4).map((keyword) => (
                    <span
                      key={keyword}
                      className="bg-[#01FAFD] text-[#06080C] text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded shadow-md"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-black tracking-tighter leading-[1.1] bg-gradient-to-r from-white via-white to-gray-400 bg-clip-text text-transparent">
                  {list.title}
                </h1>

                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm font-mono text-gray-300 uppercase tracking-widest">
                  <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-2 rounded-lg">
                    <Film className="w-4 h-4 text-[#01FAFD]" />
                    <span className="font-bold text-white">
                      {movieCount} Movies
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-2 rounded-lg">
                    <Tv className="w-4 h-4 text-[#01FAFD]" />
                    <span className="font-bold text-white">
                      {tvCount} TV Shows
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-2 rounded-lg">
                    <ListChecks className="w-4 h-4 text-[#01FAFD]" />
                    <span>Curated Collection</span>
                  </div>
                </div>
              </header>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-16 lg:px-24 mt-4 sm:mt-6 md:mt-8 relative z-20">
          <div className="flex flex-col lg:flex-row gap-6 md:gap-8 lg:gap-12">
            {/* Main Content */}
            <div className="lg:w-2/3 space-y-4 sm:space-y-6 md:space-y-8 lg:space-y-10">
              <div className="bg-[#0A0E14] rounded-xl md:rounded-2xl p-4 sm:p-5 md:p-6 lg:p-8 border border-white/5 shadow-xl">
                <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-5">
                  <div className="w-1 h-6 md:h-8 bg-[#01FAFD] rounded-full" />
                  <h2 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold tracking-tight">About This List</h2>
                </div>
                <p className="text-gray-300 leading-relaxed text-sm sm:text-base lg:text-lg">
                  {list.shortDescription}
                </p>
              </div>

              <div
                className="text-gray-300 leading-relaxed space-y-4 prose prose-invert prose-sm sm:prose-base lg:prose-lg max-w-none"
                dangerouslySetInnerHTML={{
                  __html: list.introduction || '',
                }}
              />

              <section className="space-y-4 md:space-y-6">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-1 h-6 md:h-8 bg-[#01FAFD] rounded-full" />
                  <h2 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold tracking-tight">The Collection</h2>
                  <span className="text-[10px] md:text-xs text-gray-500">{counted.length} titles</span>
                </div>

                <ListEntries entries={entries} />
              </section>

              <section className="border-t border-white/5 pt-4 sm:pt-6 md:pt-8">
                <div
                  className="text-gray-300 leading-relaxed space-y-4 prose prose-invert prose-sm sm:prose-base lg:prose-lg max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: list.conclusion || '',
                  }}
                />
              </section>
            </div>

            {/* Sidebar */}
            <div className="lg:w-1/3 lg:sticky lg:top-24 lg:self-start space-y-4 sm:space-y-6">
              {relatedLists.length > 0 && (
                <div className="bg-[#0A0E14] rounded-xl md:rounded-2xl border border-white/5 p-3 sm:p-4 md:p-6">
                  <div className="flex items-center gap-2 pb-2 sm:pb-3 border-b border-white/5 mb-3 sm:mb-4">
                    <div className="w-1 h-4 sm:h-5 bg-[#01FAFD] rounded-full" />
                    <h3 className="text-[10px] sm:text-xs md:text-sm font-bold tracking-widest text-gray-400 uppercase">Related Lists</h3>
                  </div>
                  <div className="space-y-2 sm:space-y-3">
                    {relatedLists.map((relatedList) => (
                      <Link
                        key={relatedList.id}
                        href={`/list/${relatedList.slug}`}
                        className="group flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-[#10151D] rounded-lg sm:rounded-xl border border-white/5 hover:border-[#01FAFD]/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
                      >
                        <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden flex-shrink-0 bg-[#10151D]">
                          <Image
                            src={relatedList.coverImage}
                            alt={relatedList.title}
                            fill
                            sizes="64px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[10px] sm:text-xs md:text-sm font-bold text-white group-hover:text-[#01FAFD] transition-colors line-clamp-2">
                            {relatedList.title}
                          </h4>
                          <p className="text-[8px] sm:text-[10px] text-gray-400 mt-0.5 sm:mt-1">
                            {relatedList.movies.filter((entry) => !entry.basis).length} titles
                          </p>
                        </div>
                        <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600 group-hover:text-[#01FAFD] group-hover:translate-x-1 transition-all rotate-180" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {relatedArticles.length > 0 && (
                <div className="bg-[#0A0E14] rounded-xl md:rounded-2xl border border-white/5 p-3 sm:p-4 md:p-6">
                  <div className="flex items-center gap-2 pb-2 sm:pb-3 border-b border-white/5 mb-3 sm:mb-4">
                    <div className="w-1 h-4 sm:h-5 bg-[#01FAFD] rounded-full" />
                    <h3 className="text-[10px] sm:text-xs md:text-sm font-bold tracking-widest text-gray-400 uppercase">Related Articles</h3>
                  </div>
                  <div className="space-y-2 sm:space-y-3">
                    {relatedArticles.map((article) => (
                      <Link
                        key={article.id}
                        href={`/blog/${article.slug}`}
                        className="group flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-[#10151D] rounded-lg sm:rounded-xl border border-white/5 hover:border-[#01FAFD]/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
                      >
                        <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden flex-shrink-0 bg-[#10151D]">
                          <Image
                            src={article.coverImage}
                            alt={article.title}
                            fill
                            sizes="64px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[10px] sm:text-xs md:text-sm font-bold text-white group-hover:text-[#01FAFD] transition-colors line-clamp-2">
                            {article.title}
                          </h4>
                          <p className="text-[8px] sm:text-[10px] text-gray-400 mt-0.5 sm:mt-1">
                            {article.readTime}
                          </p>
                        </div>
                        <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600 group-hover:text-[#01FAFD] group-hover:translate-x-1 transition-all rotate-180" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-[#0A0E14] rounded-xl md:rounded-2xl border border-white/5 p-3 sm:p-4 md:p-6">
                <div className="flex items-center gap-2 pb-2 sm:pb-3 border-b border-white/5 mb-3 sm:mb-4">
                  <div className="w-1 h-4 sm:h-5 bg-[#01FAFD] rounded-full" />
                  <h3 className="text-[10px] sm:text-xs md:text-sm font-bold tracking-widest text-gray-400 uppercase">Collection Stats</h3>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <div className="bg-white/5 rounded-lg p-2 sm:p-3 text-center">
                    <p className="text-xl sm:text-2xl md:text-3xl font-black text-white">
                      {movieCount}
                    </p>
                    <p className="text-[8px] sm:text-[10px] text-gray-400 uppercase tracking-wider">Films</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-2 sm:p-3 text-center">
                    <p className="text-xl sm:text-2xl md:text-3xl font-black text-white">
                      {tvCount}
                    </p>
                    <p className="text-[8px] sm:text-[10px] text-gray-400 uppercase tracking-wider">TV Shows</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#0A0E14] rounded-xl md:rounded-2xl border border-white/5 p-2 sm:p-3">
                <div className="flex justify-center">
                  <AdsterraAd adKey={AD_KEY_300x250} width={300} height={250} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 py-10 sm:mt-12 text-center">
            <Link
              href="/list"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-[#01FAFD] transition-colors text-xs sm:text-sm font-mono uppercase tracking-wider hover:gap-3"
            >
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
              Browse All Lists
            </Link>
          </div>
        </div>

      </div>
    </>
  );
}
