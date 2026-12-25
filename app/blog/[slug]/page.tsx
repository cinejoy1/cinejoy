import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Clock, Film, Star, User } from 'lucide-react';
import ArticleContent from '@/components/ArticleContent';
import { CopyLinkButton } from '@/components/CopyLinkButton';
import JsonLd from '@/components/JsonLd';
import { articles, type Article } from '@/lib/articles';
import { titleHref } from '@/lib/links';
import { movieLists } from '@/lib/lists';
import { breadcrumbs, notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getMovie, getTitles } from '@/lib/server/tmdb';
import { SITE_URL } from '@/lib/site';
import type { Movie } from '@/lib/tmdb-types';

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}

/** "June 28, 2026" -> "2026-06-28" */
const isoDate = (date: string) => new Date(`${date} UTC`).toISOString().slice(0, 10);

/** The film the article is about, then similar ones, then trending ones if too few are known. */
async function getRelatedMovies(article: Article): Promise<Movie[]> {
  try {
    const main = article.related ? await getMovie(article.related) : null;
    const related = main ? [main.item, ...main.related] : [];
    const extra = related.length < 5 ? await getTitles('movie', 'trending/movie/week') : [];
    const known = new Set(related.map(({ id }) => id));
    return [...related, ...extra.filter(({ id }) => !known.has(id))].filter((movie) => movie.poster_path).slice(0, 5);
  } catch (error) {
    // The article itself does not depend on TMDB, so it is still shown.
    console.error(error instanceof Error ? error.message : error);
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = articles.find((entry) => entry.slug === slug);
  if (!article) return notFoundMetadata;
  const title = article.seoTitle || article.title;
  const metadata = pageMetadata({
    title,
    description: article.seoDescription || article.excerpt,
    path: `/blog/${article.slug}`,
    type: 'article',
    image: { url: article.coverImage, alt: title },
  });
  return {
    ...metadata,
    authors: [{ name: article.author }],
    openGraph: { ...metadata.openGraph, type: 'article', publishedTime: isoDate(article.date), authors: [article.author] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const p = await params;
  const article = articles.find((a) => a.slug === p.slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = articles.filter(a =>
    a.id !== article.id &&
    a.keywords.some(k => article.keywords.some(ak => ak.toLowerCase() === k.toLowerCase()))
  ).slice(0, 4);

  const relatedLists = movieLists.filter(list =>
    list.keywords?.some(keyword =>
      article.keywords.some(articleKeyword =>
        articleKeyword.toLowerCase().includes(keyword.toLowerCase()) ||
        keyword.toLowerCase().includes(articleKeyword.toLowerCase())
      )
    )
  ).slice(0, 6);

  const relatedMovies = article.showRelatedMovies !== false ? await getRelatedMovies(article) : [];
  const seoTitle = article.seoTitle || article.title;
  const path = `/blog/${article.slug}`;

  return (
    <div className="min-h-screen bg-[#06080C]">

      <JsonLd data={breadcrumbs({ name: 'Blog', path: '/blog' }, { name: article.title, path })} />
      <JsonLd
        data={{
          '@type': 'Article',
          mainEntityOfPage: `${SITE_URL}${path}`,
          headline: article.title,
          description: article.seoDescription || article.excerpt,
          author: { '@type': 'Person', name: article.author },
          publisher: { '@type': 'Organization', name: 'FlixTor', logo: { '@type': 'ImageObject', url: `${SITE_URL}/img/logo.png` } },
          image: `${SITE_URL}${article.coverImage}`,
          datePublished: isoDate(article.date),
        }}
      />

      <div className="relative w-full min-h-[60vh] md:min-h-[70vh] flex flex-col justify-end pb-16 pt-32 mb-8 md:mb-12 border-b border-white/5 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={article.coverImage}
            alt={seoTitle}
            fill
            className="object-cover object-center scale-105"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06080C] via-[#06080C]/60 to-[#06080C]/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-l from-black/40 via-transparent to-transparent" />
        </div>

        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-48 h-48 sm:w-64 sm:h-64 md:w-96 md:h-96 bg-[#01FAFD]/15 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-40 h-40 sm:w-56 sm:h-56 md:w-80 md:h-80 bg-[#01D4D7]/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 w-full">
          <Link 
            href="/blog"
            className="inline-flex items-center text-xs font-mono uppercase tracking-widest text-gray-300 hover:text-[#01FAFD] transition-colors mb-6 md:mb-8 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog
          </Link>

          <header>
            <div className="flex flex-wrap gap-2 mb-4 md:mb-6">
              {article.keywords.slice(0, 4).map(keyword => (
                <span key={keyword} className="bg-[#01FAFD] text-[#06080C] text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded shadow-md">
                  {keyword}
                </span>
              ))}
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase mb-4 md:mb-6 text-white leading-tight drop-shadow-lg bg-gradient-to-r from-white via-white to-gray-400 bg-clip-text text-transparent">
              {article.title}
            </h1>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 md:gap-6 pt-4 md:pt-6 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-4 md:gap-6 text-xs sm:text-sm font-mono text-gray-300 uppercase tracking-widest bg-black/40 px-4 py-2 rounded-lg backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#01FAFD]" />
                  <span className="font-bold text-white">{article.author}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{article.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{article.readTime}</span>
                </div>
              </div>
              <CopyLinkButton />
            </div>
          </header>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <style dangerouslySetInnerHTML={{
          __html: `
            .article-content ul { list-style-type: disc !important; padding-left: 1.5rem !important; margin: 1rem 0 !important; }
            .article-content li { color: #d1d5db !important; margin-bottom: 0.5rem !important; list-style-type: disc !important; }
            .article-content li::marker { color: #01FAFD !important; }
            .article-content ol { list-style-type: decimal !important; padding-left: 1.5rem !important; margin: 1rem 0 !important; }
            .article-content ol li::marker { color: #01FAFD !important; }
          `
        }} />

        <div className="text-gray-300 prose prose-invert prose-sm sm:prose-base lg:prose-lg max-w-none [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-4 [&_li]:text-gray-300 [&_li]:mb-2 [&_li::marker]:text-[#01FAFD] [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-4 [&_ol_li::marker]:text-[#01FAFD]">
          <ArticleContent content={article.content} />
        </div>

        {/* RELATED ARTICLES */}
        {relatedArticles.length > 0 && (
          <div className="mt-16 pt-8 border-t border-white/5">
            <div className="flex items-center gap-2 pb-4 border-b border-white/5 mb-6">
              <div className="w-1 h-6 bg-[#01FAFD] rounded-full" />
              <h3 className="text-sm font-bold tracking-widest text-gray-400 uppercase">Related Articles</h3>
              <span className="text-[10px] text-gray-500">{relatedArticles.length} articles</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {relatedArticles.map((relArticle) => (
                <Link 
                  key={relArticle.id} 
                  href={`/blog/${relArticle.slug}`}
                  className="group flex flex-col bg-[#0A0E14] border border-white/5 rounded-xl overflow-hidden hover:border-[#01FAFD]/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <Image
                      src={relArticle.coverImage}
                      alt={relArticle.seoTitle || relArticle.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E14] to-transparent opacity-80" />
                  </div>

                  <div className="p-3 md:p-4 flex flex-col flex-1">
                    <h4 className="text-xs sm:text-sm font-bold text-white mb-2 tracking-tight line-clamp-2 group-hover:text-[#01FAFD] transition-colors">
                      {relArticle.title}
                    </h4>
                    <div className="flex items-center gap-2 text-[8px] sm:text-[10px] font-mono text-gray-500 uppercase tracking-widest mt-auto">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {relArticle.date}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* RELATED LISTS */}
        {relatedLists.length > 0 && (
          <div className="mt-16 pt-8 border-t border-white/5">
            <div className="flex items-center gap-2 pb-4 border-b border-white/5 mb-6">
              <div className="w-1 h-6 bg-[#01FAFD] rounded-full" />
              <h3 className="text-sm font-bold tracking-widest text-gray-400 uppercase">Related Lists</h3>
              <span className="text-[10px] text-gray-500">{relatedLists.length} collections</span>
            </div>

            <div className="space-y-3">
              {relatedLists.map((list) => (
                <Link
                  key={list.id}
                  href={`/list/${list.slug}`}
                  className="group flex items-center gap-3 md:gap-4 p-3 md:p-4 bg-[#0A0E14] rounded-xl border border-white/5 hover:border-[#01FAFD]/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
                >
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden flex-shrink-0 bg-[#10151D]">
                    <Image
                      src={list.coverImage}
                      alt={list.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm md:text-base font-bold text-white group-hover:text-[#01FAFD] transition-colors line-clamp-2">
                      {list.title}
                    </h4>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] text-gray-400">
                        {list.movies.filter((m) => m.type === 'movie' || !m.type).length || 0} Films
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {list.movies.filter((m) => m.type === 'tv').length || 0} TV Shows
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-[#01FAFD] group-hover:translate-x-1 transition-all flex-shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* RELATED MOVIES */}
        {relatedMovies.length > 0 && (
          <div className="mt-16 pt-8 border-t border-white/5">
            <div className="flex items-center gap-2 pb-4 border-b border-white/5 mb-6">
              <div className="w-1 h-6 bg-[#01FAFD] rounded-full" />
              <h3 className="text-sm font-bold tracking-widest text-gray-400 uppercase">Related Movies</h3>
              <span className="text-[10px] text-gray-500">{relatedMovies.length} movies</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 md:gap-4">
              {relatedMovies.map((movie, index) => {
                const hideOnMobile = index > 2;
                return (
                  <Link
                    key={movie.id}
                    href={titleHref(movie, 'movie')}
                    className={`group flex flex-col ${hideOnMobile ? 'hidden sm:flex' : 'flex'}`}
                  >
                    <div className="w-full aspect-[2/3] relative overflow-hidden rounded-xl border border-white/5 group-hover:border-[#01FAFD] transition-colors mb-2 bg-[#10151D]">
                      {movie.poster_path ? (
                        <Image
                          src={`https://image.tmdb.org/t/p/w185${movie.poster_path}`}
                          alt={movie.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          <Film className="w-8 h-8" />
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2">
                        <div className="flex items-center gap-1 text-[#01FAFD] text-xs">
                          <Star className="w-3 h-3 fill-current" />
                          <span>{movie.vote_average?.toFixed(1) || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-white font-bold tracking-tight text-xs sm:text-sm mb-0.5 truncate group-hover:text-[#01FAFD] transition-colors">
                        {movie.title}
                      </span>
                      <span className="text-[10px] text-gray-500 font-mono">
                        {movie.release_date?.split('-')[0] || 'N/A'}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-16 py-12 border-t border-white/5 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-[#01FAFD] transition-colors text-xs sm:text-sm font-mono uppercase tracking-wider hover:gap-3 transition-all"
          >
            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
            Browse All Articles
          </Link>
        </div>
      </div>
    </div>
  );
}