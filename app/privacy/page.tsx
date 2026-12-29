import Link from 'next/link';
import InfoPage from '@/components/layout/InfoPage';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'What Cinejoy stores in your browser, which outside services it uses, and what happens to contact form messages.',
  path: '/privacy',
  index: false,
});

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy Policy"
      updated="December 26, 2026"
      intro={<p>Cinejoy has no user accounts. You can browse, search and keep a watchlist without telling us who you are.</p>}
    >
      <p>The site does use outside services for analytics, advertising, trailers and images, and these receive some information about your visit. This page lists them. It covers cinejoy.media only: other websites we link to, including play.flixtor.plus, have their own practices.</p>

      <h2>What stays in your browser</h2>
      <p>Your watchlist, favorites, viewing history and the titles you skip in the Movie Picker are saved in your browser&apos;s local storage. Your watchlist, favorites and history are not sent to us. The numbers of skipped titles are sent with each Movie Picker request, only to leave those titles out of the results.</p>
      <p>Searches, filters and Movie Picker answers are sent to our server, which asks The Movie Database (TMDB) for matching titles. TMDB receives the search itself, not your IP address. Like most websites, our hosting provider processes technical data such as IP addresses to deliver pages.</p>

      <h2>Outside services</h2>
      <p>Each of these services receives your IP address and browser details.</p>
      <ul>
        <li><strong>Analytics:</strong> Google Tag Manager and Google Analytics collect usage data, such as the pages you visit and your device type.</li>
        <li><strong>Advertising:</strong> we show ads from the Adsterra network. Its scripts run on our pages, can open a new tab or window when you click, and can load content from other advertising companies.</li>
        <li><strong>Trailers:</strong> videos come from YouTube, which receives data when a trailer loads. On most pages this happens when you press play. A few articles include a video that loads when you scroll near it.</li>
        <li><strong>Images:</strong> some pictures, such as the photos of reviewers, load directly from TMDB or Gravatar.</li>
      </ul>

      <h2>Cookies</h2>
      <p>We do not set cookies of our own. Google, the advertising network and YouTube can set cookies or use similar storage. Our <Link prefetch={false} href="/cookies">Cookie Policy</Link> has the details and explains how to block them.</p>

      <h2>Contact messages and your choices</h2>
      <p>If you use the contact form, we receive your name, email address and message through an email delivery service, and use them to answer you. Your IP address is held briefly in memory to limit spam. To remove your watchlist, favorites and history, clear them on the <Link prefetch={false} href="/library">watchlist page</Link> or clear this site&apos;s data in your browser settings. For questions about your data, use the <Link prefetch={false} href="/contact">contact page</Link>.</p>

      <h2>Changes</h2>
      <p>We will update this page, and the date at the top, when the services we use change.</p>
    </InfoPage>
  );
}
