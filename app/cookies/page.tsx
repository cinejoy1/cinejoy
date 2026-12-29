import Link from 'next/link';
import InfoPage from '@/components/layout/InfoPage';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Cookie Policy',
  description: 'Which cookies and browser storage Cinejoy and its analytics, advertising and video services use, and how to control them.',
  path: '/cookies',
  index: false,
});

export default function CookiesPage() {
  return (
    <InfoPage
      title="Cookie Policy"
      updated="December 25, 2026"
      intro={<p>Cinejoy saves your lists in your browser&apos;s local storage and does not set cookies of its own.</p>}
    >
      <p>Outside services on our pages can set cookies. This page explains what is used and how you can control it.</p>

      <h2>Saved by Cinejoy</h2>
      <p>These entries are saved in your browser only:</p>
      <ul>
        <li><strong>Your lists:</strong> watchlist, favorites and viewing history.</li>
        <li><strong>Movie Picker:</strong> the titles you skipped. Their numbers are sent with each request, so that they are not suggested again.</li>
      </ul>

      <h2>Used by outside services</h2>
      <p>Google Analytics and Google Tag Manager use cookies to measure visits. The Adsterra advertising network and its partners can use cookies or similar storage to show and measure ads, which can include tracking across websites. YouTube can store data in your browser when a trailer loads or plays.</p>

      <h2>Your choices</h2>
      <p>You can block or delete cookies and site data in your browser settings. Cinejoy works without the cookies of outside services.</p>
      <p>Deleting the data for this site also deletes your watchlist, favorites and history. They cannot be restored.</p>
      <p>The privacy policies of Google, YouTube and Adsterra describe how they use this information. See also our <Link prefetch={false} href="/privacy">Privacy Policy</Link>.</p>
    </InfoPage>
  );
}
