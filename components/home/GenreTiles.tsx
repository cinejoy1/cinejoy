import TmdbImage from '@/components/ui/TmdbImage';
import Link from 'next/link';
import type { Genre } from '@/lib/genres';
import { tmdbImage } from '@/lib/images';

export default function GenreTiles({ tiles }: { tiles: { genre: Genre; image: string | null }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {tiles.map(({ genre, image }) => (
        <li key={genre.slug}>
          <Link href={`/genre/${genre.slug}`} prefetch={false} className="group relative flex h-24 items-end overflow-hidden rounded-art bg-raised p-3.5 ring-1 ring-white/8 transition-shadow hover:ring-2 hover:ring-lime md:h-28">
            {image && <TmdbImage src={tmdbImage(image, 'w342')} alt="" fill sizes="(max-width: 640px) 48vw, 220px" className="object-cover opacity-45 transition-opacity duration-300 group-hover:opacity-70" />}
            <span className="absolute inset-0 bg-linear-to-t from-black/85 to-transparent" />
            <span className="display relative text-lg text-white group-hover:text-lime">{genre.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
