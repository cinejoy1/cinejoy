import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleCard from '@/components/cards/ArticleCard';
import CollectionCard from '@/components/cards/CollectionCard';
import TitleCard from '@/components/cards/TitleCard';
import ArticleContent, { headingsOf } from '@/components/content/ArticleContent';
import JsonLd from '@/components/JsonLd';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { chipClass } from '@/components/ui/Chip';
import CopyButton from '@/components/ui/CopyButton';
import Rail, { RAIL_POSTER } from '@/components/ui/Rail';
import SectionHeading from '@/components/ui/SectionHeading';
import { articleCategory, articles, articlesForTags, featuredArticles, findArticle, isoDate, listsForTags, type Article } from '@/lib/content';
import { breadcrumbs, notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getMovie, getTitles } from '@/lib/server/tmdb';
import { LOGO_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';
import type { Movie } from '@/lib/tmdb-types';

type Props = { params: Promise<{ slug: string }> };

// All articles are built in advance. The related movies are renewed at most once a week.
export const revalidate = 604800;
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

/** The film the article is about, then similar ones, then trending ones if too few are known. */
async function getRelatedMovies(article: Article): Promise<Movie[]> {
  if (article.showRelatedMovies === false) return [];
  // A failure is not caught: Next.js then keeps the article as it was, with its movies.
  const main = article.related ? await getMovie(article.related) : null;
  const related = main ? [main.item, ...main.related, ...main.similar] : [];
  const extra = related.length < 8 ? await getTitles('movie', 'trending/movie/week') : [];
  const known = new Set(related.map(({ id }) => id));
  return [...related, ...extra.filter(({ id }) => !known.has(id))].filter((movie) => movie.poster_path).slice(0, 12);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = findArticle((await params).slug);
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
  const article = findArticle((await params).slug);
  if (!article) notFound();

  const byTag = articlesForTags(article.keywords, article);
  // Too few share a tag: the newest ones fill up.
  const related = [...byTag, ...featuredArticles.filter((entry) => entry !== article && !byTag.includes(entry))].slice(0, 3);
  const lists = listsForTags(article.keywords).slice(0, 3);
  const movies = await getRelatedMovies(article);
  const headings = headingsOf(article.content);
  const path = `/blog/${article.slug}`;
  const contents = (
    <ol className="space-y-0.5 text-[0.9375rem]">
      {headings.map(({ id, text }) => <li key={id}><a href={`#${id}`} className="block py-1.5 leading-snug text-soft hover:text-lime">{text}</a></li>)}
    </ol>
  );

  return (
    <article>
      <JsonLd data={breadcrumbs({ name: 'Blog', path: '/blog' }, { name: article.title, path })} />
      <JsonLd
        data={{
          '@type': 'Article',
          mainEntityOfPage: `${SITE_URL}${path}`,
          headline: article.title,
          description: article.seoDescription || article.excerpt,
          author: { '@type': article.author === SITE_NAME ? 'Organization' : 'Person', name: article.author },
          publisher: { '@type': 'Organization', name: SITE_NAME, logo: LOGO_IMAGE },
          image: `${SITE_URL}${article.coverImage}`,
          datePublished: isoDate(article.date),
        }}
      />

      <header className="wrap pt-6 md:pt-9">
        <Breadcrumbs items={[{ label: 'Blog', href: '/blog' }, { label: article.title }]} />
        <div className="grid items-center gap-7 pt-2 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
          <div>
            <p className="font-semibold"><Link href={`/blog?category=${article.category}`} prefetch={false} className="text-lime hover:text-lime-hi">{articleCategory(article)}</Link></p>
            <h1 className="display mt-3 text-[1.875rem] md:text-[2.625rem]">{article.title}</h1>
            <p className="mt-4 text-lg text-white/80">{article.excerpt}</p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line/70 pt-4">
              <p className="text-[0.9375rem] text-soft">
                <span className="font-semibold text-white">{article.author}</span><br />
                <time dateTime={isoDate(article.date)}>{article.date}</time>, {article.readTime}
              </p>
              <CopyButton label="Copy link" />
            </div>
          </div>
          <div className="relative aspect-video overflow-hidden rounded-box bg-card ring-1 ring-white/8 max-lg:order-first">
            <Image src={article.coverImage} alt={article.seoTitle || article.title} fill priority sizes="(max-width: 1024px) 100vw, 680px" className="object-cover" />
          </div>
        </div>
      </header>

      <div className="wrap mt-8 grid gap-x-14 md:mt-12 lg:grid-cols-[15rem_minmax(0,46rem)]">
        {headings.length > 3 ? (
          <nav aria-label="In this article" className="max-lg:mb-9">
            <details className="rounded-box border border-line bg-card px-5 py-3 lg:hidden">
              <summary className="py-1 font-semibold">In this article</summary>
              <div className="mt-2">{contents}</div>
            </details>
            <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto max-lg:hidden">
              <p className="mb-2 font-semibold">In this article</p>
              {contents}
            </div>
          </nav>
        ) : <div className="max-lg:hidden" />}
        <div className="min-w-0">
          <ArticleContent html={article.content} />
          <ul aria-label="Tags" className="mt-10 flex flex-wrap gap-2 border-t border-line/70 pt-6">
            {article.keywords.map((tag) => <li key={tag}><Link href={`/blog?tag=${encodeURIComponent(tag)}`} prefetch={false} className={chipClass()}>{tag}</Link></li>)}
          </ul>
        </div>
      </div>

      <div className="wrap mt-10 divide-y divide-line/70 border-t border-line/70">
        {movies.length > 0 && (
          <section aria-labelledby="related-movies" className="section">
            <SectionHeading id="related-movies" title="Related movies" />
            <Rail label="Related movies">{movies.map((movie) => <li key={movie.id} className={RAIL_POSTER}><TitleCard item={movie} type="movie" sizes="184px" /></li>)}</Rail>
          </section>
        )}
        {lists.length > 0 && (
          <section aria-labelledby="related-lists" className="section">
            <SectionHeading id="related-lists" title="Related collections" />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{lists.map((list) => <CollectionCard key={list.slug} list={list} />)}</div>
          </section>
        )}
        <section aria-labelledby="related-articles" className="section">
          <SectionHeading id="related-articles" title="Keep reading" more={{ href: '/blog', label: 'All articles' }} />
          <div className="grid gap-x-6 gap-y-9 md:grid-cols-3">{related.map((entry) => <ArticleCard key={entry.slug} article={entry} />)}</div>
        </section>
      </div>
    </article>
  );
}
