import type { Metadata } from 'next';
import { truncate } from './format';
import { SITE_NAME, SITE_URL, SOCIAL_IMAGE } from './site';

interface PageInfo {
  /** Without the site name: the root layout adds " | Cinejoy". */
  title: string;
  description: string;
  /** Path of the page itself, such as "/movies". Becomes the canonical URL. */
  path: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
  type?: 'website' | 'article' | 'profile' | 'video.movie' | 'video.tv_show';
  index?: boolean;
}

/** Gives a page its own title, description, canonical URL and sharing details. */
export function pageMetadata({ title, description, path, image, type = 'website', index = true }: PageInfo): Metadata {
  const url = `${SITE_URL}${path}`;
  const summary = truncate(description, 160);
  const images = [image || { url: SOCIAL_IMAGE, alt: SITE_NAME }];
  return {
    title,
    description: summary,
    alternates: { canonical: url },
    robots: { index, follow: true },
    openGraph: { title, description: summary, url, siteName: SITE_NAME, locale: 'en_US', type, images },
    twitter: { card: 'summary_large_image', title, description: summary, images: images.map((entry) => entry.url) },
  };
}

/** For pages that should stay out of search results. No canonical is set. */
export const notFoundMetadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
};

/** Breadcrumb structured data, from the homepage down to the current page. */
export function breadcrumbs(...trail: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...trail].map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  };
}
