import BlogIndex from '@/components/BlogIndex';
import JsonLd from '@/components/JsonLd';
import { breadcrumbs, pageMetadata } from '@/lib/metadata';
import { getHeaderImage } from '@/lib/server/tmdb';

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: 'Movie & TV Articles',
  description: 'Articles about upcoming movies, recent releases and TV shows, with cast details, release dates and background.',
  path: '/blog',
});

export default async function BlogPage() {
  return (
    <>
      <JsonLd data={breadcrumbs({ name: 'Blog', path: '/blog' })} />
      <BlogIndex heroImage={await getHeaderImage()} />
    </>
  );
}
