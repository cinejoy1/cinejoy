'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { ADS, isQuietPage } from '@/lib/ads';

const { on, src } = ADS.socialBar;
const ID = 'social-bar';

/** Loads the Adsterra Social Bar once, after the page itself has finished loading. */
export default function SocialBar() {
  const pathname = usePathname();
  const show = on && !isQuietPage(pathname);

  // The bar cannot be taken off a page again. A quiet page reached without a page load is
  // therefore loaded anew. The links in the footer and the menu already do a page load.
  useEffect(() => {
    if (!show && document.getElementById(ID)) window.location.reload();
  }, [show]);

  return show ? <Script id={ID} src={src} strategy="lazyOnload" data-cfasync="false" /> : null;
}
