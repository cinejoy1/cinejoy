import TmdbImage from '@/components/ui/TmdbImage';
import { ButtonLink } from '@/components/ui/Button';
import { tmdbImage } from '@/lib/images';
import type { Movie } from '@/lib/tmdb-types';

// Real answers of the picker. Each link opens it with that answer chosen.
const STARTERS = [
  { label: 'Make me laugh', href: '/match?mood=laugh' },
  { label: 'Keep me on edge', href: '/match?mood=thrill' },
  { label: 'Make me think', href: '/match?mood=think' },
  { label: 'Something cozy', href: '/match?mood=cozy' },
];

/** The one place on the homepage where lime is used as a surface. */
export default function PickerPromo({ posters }: { posters: Movie[] }) {
  return (
    <section aria-labelledby="picker-promo" className="wrap">
      <div className="relative grid overflow-hidden rounded-box bg-lime text-ink md:grid-cols-[1.15fr_1fr]">
        <div className="p-6 sm:p-8 md:py-11 md:pl-11">
          <h2 id="picker-promo" className="display text-[2rem] md:text-[2.75rem]">Not sure what to watch tonight?</h2>
          <p className="mt-3 max-w-md text-base font-medium text-ink/75 md:text-lg">
            Tell the Movie Picker your mood, your time and your taste. It suggests a movie or a show, and says why.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {STARTERS.map(({ label, href }) => (
              <ButtonLink key={href} href={href} prefetch={false} size="sm" className="rounded-full border border-ink/30 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-lime">{label}</ButtonLink>
            ))}
          </div>
          <ButtonLink href="/match" variant="dark" size="lg" className="mt-6">Start the picker</ButtonLink>
        </div>
        <div aria-hidden className="relative hidden md:block">
          {posters.slice(0, 3).map((movie, index) => (
            <div
              key={movie.id}
              className="absolute top-9 aspect-[2/3] w-[10.5rem] overflow-hidden rounded-art shadow-2xl ring-4 ring-ink lg:w-[12.5rem]"
              style={{ left: `${index * 25 + 3}%`, transform: `rotate(${(index - 1) * 5}deg) translateY(${index === 1 ? 0 : 22}px)`, zIndex: index === 1 ? 3 : index }}
            >
              <TmdbImage src={tmdbImage(movie.poster_path, 'w342')} alt="" fill sizes="200px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
