import Link from 'next/link';
import InfoPage from '@/components/layout/InfoPage';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Our Story',
  description: 'Why Cinejoy exists: a place for people who love film to find their next movie or TV show.',
  path: '/about',
  index: false,
});

export default function AboutPage() {
  return (
    <InfoPage
      title="Our story"
      intro={<p>We didn&apos;t build Cinejoy to fill a gap in a market. We built it because we are captivated by the power of the frame.</p>}
    >
      <p>We live for the sharp snap of a clapperboard, the rhythm of a flawless match cut, the grain of authentic celluloid, and the heavy silence of a theater right before the projector throws its first beam of light across the room. For us, cinema is not background noise for scrolling.</p>
      <blockquote><p>A single two-hour film can change your perspective, take you into unmapped worlds, and express emotions that regular language fails to capture.</p></blockquote>
      <h2>Finding a great film should not be a chore</h2>
      <p>Independent cinema, older classics and foreign films are easy to miss when the same few titles are always at the front. Cinejoy lets you look for yourself: by genre, year, language, theme, or the people who made the film.</p>
      <h3>Go beyond genre</h3>
      <p>Follow a film to its director, writer, cinematographer, editor or composer, and see what else they worked on. Theme pages gather titles that share a subject.</p>
      <h3>You choose the filters</h3>
      <p>We do not build a profile of your taste. The <Link prefetch={false} href="/match">Movie Picker</Link> only uses the answers you give it, and your watchlist, favorites and history stay in your own browser.</p>
      <h2>Good to know</h2>
      <p>Movie and TV details, posters and ratings come from The Movie Database (TMDB).</p>
      <p>Cinejoy is free to use and has no accounts. It shows advertising and uses analytics, as our <Link prefetch={false} href="/privacy">Privacy Policy</Link> and <Link prefetch={false} href="/cookies">Cookie Policy</Link> explain.</p>
    </InfoPage>
  );
}
