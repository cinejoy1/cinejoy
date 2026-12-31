import { Fragment } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import AdBanner from '@/components/ads/AdBanner';
import NativeBanner from '@/components/ads/NativeBanner';
import ArticleCard from '@/components/cards/ArticleCard';
import CollectionCard from '@/components/cards/CollectionCard';
import ArticleContent from '@/components/content/ArticleContent';
import ListEntryRow, { type ListEntry } from '@/components/content/ListEntryRow';
import JsonLd from '@/components/JsonLd';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import CopyButton from '@/components/ui/CopyButton';
import SectionHeading from '@/components/ui/SectionHeading';
import { hasBreakAfter } from '@/lib/ads';
import { articlesForTags, countTitles, findList, listCategory, relatedLists } from '@/lib/content';
import { titleHref } from '@/lib/links';
import { breadcrumbs, notFoundMetadata, pageMetadata } from '@/lib/metadata';
import { getTitleSummary, mapInBatches } from '@/lib/server/tmdb';
import { SITE_URL } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

// Built on the first visit, then refreshed at most every 14 days.
export const revalidate = 1209600;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const list = findList((await params).slug);
  if (!list) return notFoundMetadata;
  return pageMetadata({
    title: list.metaTitle,
    description: list.metaDescription,
    path: `/list/${list.slug}`,
    image: { url: list.coverImage, alt: list.title },
  });
}

export default async function ListPage({ params }: Props) {
  const list = findList((await params).slug);
  if (!list) notFound();

  const loaded = await mapInBatches(list.movies, async ({ id, type, note, basis }): Promise<ListEntry | null> => {
    const title = await getTitleSummary(type || 'movie', id);
    if (!title) console.warn(`List "${list.slug}": TMDB has no ${type || 'movie'} ${id}`);
    return title && { note, title, basis };
  });
  const entries = loaded.filter((entry) => entry !== null);
  const basis = entries.find((entry) => entry.basis);
  const ranked = entries.filter((entry) => !entry.basis);
  const tvCount = ranked.filter(({ title }) => title.media_type === 'tv').length;
  const amount = [
    ranked.length - tvCount > 0 && `${ranked.length - tvCount} ${ranked.length - tvCount === 1 ? 'movie' : 'movies'}`,
    tvCount > 0 && `${tvCount} TV ${tvCount === 1 ? 'show' : 'shows'}`,
  ].filter(Boolean).join(' and ') || countTitles(list);
  const articles = articlesForTags(list.keywords).slice(0, 3);

  return (
    <article>
      <JsonLd data={breadcrumbs({ name: 'Collections', path: '/list' }, { name: list.title, path: `/list/${list.slug}` })} />
      <JsonLd
        data={{
          '@type': 'ItemList',
          name: list.title,
          numberOfItems: entries.length,
          itemListElement: entries.map(({ title }, index) => ({
            '@type': 'ListItem', position: index + 1, name: title.title, url: `${SITE_URL}${titleHref(title)}`,
          })),
        }}
      />

      <header className="relative isolate overflow-hidden border-b border-line/60">
        <Image src={list.coverImage} alt="" fill unoptimized priority className="-z-20 object-cover object-[50%_25%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/75 to-ink/40 md:bg-linear-to-r md:from-ink md:via-ink/80 md:to-ink/10" />
        <div className="wrap flex min-h-[22rem] flex-col pt-6 pb-8 md:min-h-[27rem] md:pt-9 md:pb-11">
          <Breadcrumbs items={[{ label: 'Collections', href: '/list' }, { label: list.title }]} />
          <div className="mt-auto max-w-3xl">
            <p className="font-semibold text-lime">{listCategory(list)}</p>
            <h1 className={`display mt-2 ${list.title.length > 55 ? 'text-[1.75rem] md:text-[2.625rem]' : 'text-[2rem] md:text-[3.25rem]'}`}>
              {/* Words such as "Sci-Fi" stay on one line. */}
              {list.title.split(/(\w+-\w+)/).map((part, index) => (index % 2 ? <span key={index} className="whitespace-nowrap">{part}</span> : part))}
            </h1>
            <p className="mt-4 text-base text-white/85 md:text-lg">{list.shortDescription}</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <p className="font-semibold">{amount}</p>
              <CopyButton label="Copy link" variant="glass" />
            </div>
          </div>
        </div>
      </header>

      <div className="wrap grid gap-x-14 pt-8 md:pt-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          {list.status === 'review' && (
            <p role="note" className="mb-8 rounded-box border border-warn/40 bg-warn/8 p-4 text-[0.9375rem] text-white/85">
              <strong className="text-warn">Under review.</strong> We are still checking the credits in this list, so it may contain mistakes.
            </p>
          )}
          <ArticleContent html={list.introduction} />

          {basis && <div className="mt-10"><h2 className="sr-only">The film this list is based on</h2><ListEntryRow entry={basis} /></div>}

          <section aria-labelledby="titles" className="mt-12">
            <SectionHeading id="titles" title={basis ? 'What to watch next' : 'The list'} />
            <ol className="divide-y divide-line/70 border-t border-line/70">
              {ranked.map((entry, index) => (
                <Fragment key={`${entry.title.media_type}-${entry.title.id}`}>
                  <li className="py-7"><ListEntryRow entry={entry} position={index + 1} /></li>
                  {hasBreakAfter(index + 1, ranked.length) && <li className="py-7 has-[>[hidden]]:hidden"><AdBanner name={`list-${index + 1}`} /></li>}
                </Fragment>
              ))}
            </ol>
          </section>

          <div className="mt-8"><ArticleContent html={list.conclusion} /></div>
        </div>

        <aside aria-label="More" className="space-y-10 max-lg:mt-12">
          <AdBanner name="list-side" />
          {articles.length > 0 && (
            <section aria-labelledby="related-articles">
              <h2 id="related-articles" className="display mb-4 text-lg">Related articles</h2>
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-1">
                {articles.map((article) => <ArticleCard key={article.slug} article={article} />)}
              </div>
            </section>
          )}
        </aside>
      </div>

      <section aria-labelledby="related-lists" className="wrap section mt-8 border-t border-line/70">
        <SectionHeading id="related-lists" title="More collections" more={{ href: '/list', label: 'All collections' }} />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {relatedLists(list).map((entry) => <CollectionCard key={entry.slug} list={entry} />)}
        </div>
      </section>
      <NativeBanner className="wrap" />
    </article>
  );
}
