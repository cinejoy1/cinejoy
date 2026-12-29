import TmdbImage from '@/components/ui/TmdbImage';
import Link from 'next/link';
import { tmdbImage } from '@/lib/images';
import { personHref } from '@/lib/links';

interface Props {
  person: { id: number; name?: string; profile_path?: string | null; job?: string; known_for_department?: string };
  /** Character, job or department. */
  detail?: string;
  sizes?: string;
}

export default function PersonCard({ person, detail, sizes = '(max-width: 640px) 30vw, 150px' }: Props) {
  const name = person.name || 'Unknown';
  return (
    <Link href={personHref(person)} prefetch={false} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-art bg-card ring-1 ring-white/8 transition-shadow group-hover:ring-2 group-hover:ring-lime">
        {person.profile_path ? (
          <TmdbImage src={tmdbImage(person.profile_path, 'w185')} alt={name} fill sizes={sizes} className="object-cover object-top" />
        ) : (
          <span aria-hidden className="display absolute inset-0 grid place-items-center text-3xl text-mute">
            {name.split(' ').map((word) => word[0]).slice(0, 2).join('')}
          </span>
        )}
      </div>
      <p className="mt-2.5 line-clamp-2 text-[0.9375rem] leading-snug font-semibold text-white group-hover:text-lime">{name}</p>
      {detail && <p className="mt-0.5 line-clamp-2 text-sm text-soft">{detail}</p>}
    </Link>
  );
}
