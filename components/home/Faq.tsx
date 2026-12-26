import { Plus } from 'lucide-react';
import { SITE_NAME } from '@/lib/site';

const FAQ = [
  {
    q: `What is ${SITE_NAME}?`,
    a: `${SITE_NAME} is a movie and TV guide. You can look up titles, ratings, cast and crew, watch trailers, read articles and collections, and get suggestions for what to watch next.`,
  },
  {
    q: 'Do I need an account?',
    a: 'No. There is no registration, and nothing on the site asks you to create an account.',
  },
  {
    q: `Does it cost anything to use ${SITE_NAME}?`,
    a: `No. Browsing ${SITE_NAME} is free. The site shows advertising.`,
  },
  {
    q: 'Where do the movie details and ratings come from?',
    a: 'From The Movie Database (TMDB). This product uses the TMDB API but is not endorsed or certified by TMDB.',
  },
  {
    q: 'Where is my watchlist saved?',
    a: 'In the browser you are using, on your own device. It is not sent to us, and it disappears if you clear your browser data or switch to another device.',
  },
  {
    q: 'How do I find something to watch?',
    a: 'Search from the top of any page, browse by genre, year or language, open one of our collections, or answer a few questions in the Movie Picker.',
  },
];

export default function Faq() {
  return (
    <section aria-labelledby="faq" className="wrap section grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-14">
      <h2 id="faq" className="display text-[1.375rem] md:text-[1.75rem]">Good to know about {SITE_NAME}</h2>
      <div className="border-t border-line">
        {FAQ.map(({ q, a }) => (
          <details key={q} className="group border-b border-line">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 font-semibold hover:text-lime [&::-webkit-details-marker]:hidden">
              {q}
              <Plus aria-hidden className="size-5 shrink-0 text-lime transition-transform group-open:rotate-45" />
            </summary>
            <p className="max-w-2xl pb-5 text-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
