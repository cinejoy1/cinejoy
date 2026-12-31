'use client';

import { useContext } from 'react';
import { BannerContext } from '@/components/ads/AdBanner';

/**
 * The native ad. Use it only once on a page, with a section of content between it and any AdBanner.
 * The code behind it is in BannerProvider, for the same reason as that of AdBanner.
 */
export default function NativeBanner({ className }: { className?: string }) {
  const Native = useContext(BannerContext)?.Native;
  return Native && <Native className={className} />;
}
