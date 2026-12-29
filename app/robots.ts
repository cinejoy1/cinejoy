import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // Scripts and styles stay open even if the host adds a version after "?".
      allow: ['/', '/_next/static/'],
      // Search results and filtered views: endless addresses without content of their own.
      disallow: ['/search/', '/*?'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
