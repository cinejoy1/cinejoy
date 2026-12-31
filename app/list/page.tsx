import CollectionCard from '@/components/cards/CollectionCard';
import NativeBanner from '@/components/ads/NativeBanner';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/ui/PageHeader';
import SectionHeading from '@/components/ui/SectionHeading';
import { LIST_CATEGORIES, type ListCategory } from '@/content/categories.ts';
import { lists } from '@/lib/content';
import { breadcrumbs, pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Movie & TV Show Collections',
  description: 'Movie and TV show lists by actor, theme and mood, from Leonardo DiCaprio films to movies like Dune and Shutter Island.',
  path: '/list',
});

export default function ListsPage() {
  // Lists under review come last in their section. Empty categories are not shown.
  const sections = (Object.keys(LIST_CATEGORIES) as ListCategory[])
    .map((id) => ({
      id,
      ...LIST_CATEGORIES[id],
      entries: lists.filter((list) => list.category === id).sort((a, b) => Number(a.status === 'review') - Number(b.status === 'review')),
    }))
    .filter(({ entries }) => entries.length > 0);

  return (
    <div className="wrap">
      <JsonLd data={breadcrumbs({ name: 'Collections', path: '/list' })} />
      <PageHeader title="Collections" text="Ordered lists with a short note on every title: the best of one actor, or what to watch after a film you loved." crumbs={[{ label: 'Collections' }]} />
      <div className="space-y-12 md:space-y-16">
        {sections.map(({ id, name, description, entries }) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <SectionHeading id={`${id}-title`} title={name} text={description} />
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {entries.map((list, index) => (
                <div key={list.slug} className={index === 0 && entries.length > 2 ? 'md:col-span-2' : ''}>
                  <CollectionCard list={list} large={index === 0 && entries.length > 2} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <NativeBanner className="mt-12 md:mt-16" />
    </div>
  );
}
