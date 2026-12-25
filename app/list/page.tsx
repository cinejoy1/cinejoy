import JsonLd from '@/components/JsonLd';
import ListsIndex from '@/components/ListsIndex';
import { breadcrumbs, pageMetadata } from '@/lib/metadata';
import { getHeaderImage } from '@/lib/server/tmdb';

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: 'Movie & TV Show Lists',
  description: 'Movie and TV show lists by actor, theme and mood, from Leonardo DiCaprio films to movies like Dune and Shutter Island.',
  path: '/list',
});

export default async function ListsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs({ name: 'Lists', path: '/list' })} />
      <ListsIndex heroImage={await getHeaderImage()} />
    </>
  );
}
