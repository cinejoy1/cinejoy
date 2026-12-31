'use client';

import { createContext, useContext } from 'react';

export interface BannerProps {
  /** Different for every banner on one page. */
  name: string;
  /** Two banners stand side by side on wide screens. Phones and tablets always get one. */
  count?: 1 | 2;
  className?: string;
}

interface Banners {
  Banner: React.ComponentType<BannerProps>;
  Native: React.ComponentType<{ className?: string }>;
}
export const BannerContext = createContext<Banners | null>(null);

/**
 * The only 300x250 ad on the site. The code behind it is in BannerProvider, which is part of the
 * layout. So pages with a banner do not have to load another file.
 */
export default function AdBanner(props: BannerProps) {
  const Banner = useContext(BannerContext)?.Banner;
  return Banner && <Banner {...props} />;
}
