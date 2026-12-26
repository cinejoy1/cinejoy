import ArticleCard from '@/components/cards/ArticleCard';
import CollectionCard from '@/components/cards/CollectionCard';
import BlogBrowser from '@/components/content/BlogBrowser';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/ui/PageHeader';
import SectionHeading from '@/components/ui/SectionHeading';
import { ARTICLE_CATEGORIES } from '@/content/categories.ts';
import { articleCategory, articles, featuredArticles, featuredLists } from '@/lib/content';
import { breadcrumbs, pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Movie & TV Articles',
  description: 'Articles about upcoming movies, recent releases and TV shows, with cast details, release dates and background.',
  path: '/blog',
});

/** Tags used by more than one article. */
function commonTags(): string[] {
  const uses = new Map<string, number>();
  for (const tag of articles.flatMap(({ keywords }) => keywords)) uses.set(tag, (uses.get(tag) || 0) + 1);
  return [...uses].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([tag]) => tag);
}

export default function BlogPage() {
  const [newest] = featuredArticles;
  const categories = Object.entries(ARTICLE_CATEGORIES)
    .filter(([id]) => articles.some(({ category }) => category === id))
    .map(([id, { name }]) => ({ id, name }));
  return (
    <div className="wrap">
      <JsonLd data={breadcrumbs({ name: 'Blog', path: '/blog' })} />
      <PageHeader title="Blog" text="Release guides, box office stories and TV finales, explained." crumbs={[{ label: 'Blog' }]} />
      <BlogBrowser
        feature={newest && <ArticleCard article={newest} feature heading="h2" />}
        featureSlug={newest?.slug}
        entries={articles.map((article) => ({
          slug: article.slug, category: article.category, tags: article.keywords,
          text: [article.title, article.excerpt, articleCategory(article), ...article.keywords].join(' ').toLowerCase(),
          card: <ArticleCard article={article} heading="h2" />,
        }))}
        categories={categories}
        tags={commonTags()}
      />
      <section aria-labelledby="blog-lists" className="section mt-12 border-t border-line/70">
        <SectionHeading id="blog-lists" title="Looking for something to watch?" more={{ href: '/list', label: 'All collections' }} />
        <div className="grid gap-5 md:grid-cols-3">{featuredLists.slice(0, 3).map((list) => <CollectionCard key={list.slug} list={list} />)}</div>
      </section>
    </div>
  );
}
