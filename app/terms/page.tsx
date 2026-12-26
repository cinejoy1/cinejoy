import InfoPage from '@/components/layout/InfoPage';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Terms of Service',
  description: 'The rules for using Cinejoy, where its movie and TV data comes from, and what we do not guarantee.',
  path: '/terms',
  index: false,
});

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms of Service"
      updated="December 26, 2026"
      intro={<p>By using Cinejoy, you agree to the terms on this page. If you do not agree with them, please do not use the site.</p>}
    >
      <p>Cinejoy is a guide to movies and TV shows. It has no user accounts, and it is free to use.</p>

      <h2>Using the site</h2>
      <p>You may use Cinejoy for personal, non-commercial purposes. Please do not copy the site&apos;s data in bulk, or use bots, scrapers or other automated tools that put a heavy load on it.</p>

      <h2>Fair use of forms and search</h2>
      <p>Your watchlist, favorites and history are stored in your own browser. You are responsible for that device and for the messages you send us.</p>
      <p>Do not use the contact form or search to send spam, abusive material or harmful code. We may block access for anyone who does.</p>

      <h2>Movie data and other websites</h2>
      <p>This product uses the TMDB API but is not endorsed or certified by TMDB. Titles, descriptions, posters, ratings and reviews come from The Movie Database, and we do not claim ownership of them. Some pages link to other websites, including play.flixtor.plus. These terms cover cinejoy.media only.</p>

      <h2>No warranties</h2>
      <p>The site is provided &quot;as is&quot; and &quot;as available&quot;. Information can be incomplete, out of date or wrong, and the site can be unavailable at times. Lists saved in your browser can be lost, for example when you clear its data.</p>

      <h2>Changes</h2>
      <p>We may change these terms. The date at the top shows the latest version, and it applies when you continue to use cinejoy.media.</p>
    </InfoPage>
  );
}
