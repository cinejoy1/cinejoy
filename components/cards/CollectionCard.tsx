import Image from 'next/image';
import Link from 'next/link';
import { countTitles, listCategory, listHref, type MovieList } from '@/lib/content';

/** "large" fills a wide space, for the first card of a section. */
export default function CollectionCard({ list, large, heading: Heading = 'h3' }: { list: MovieList; large?: boolean; heading?: 'h2' | 'h3' }) {
  return (
    <Link href={listHref(list)} prefetch={false} className={`group relative flex h-full flex-col justify-end overflow-hidden rounded-box bg-card ring-1 ring-white/8 transition-shadow hover:ring-2 hover:ring-lime ${large ? 'min-h-72 md:min-h-[25rem]' : 'min-h-60'}`}>
      <Image
        src={list.coverImage}
        alt=""
        fill
        sizes={large ? '(max-width: 768px) 100vw, 680px' : '(max-width: 768px) 100vw, 440px'}
        className="object-cover object-[50%_25%] transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <span className="absolute inset-0 bg-linear-to-t from-black via-black/70 via-35% to-black/5" />
      <div className="relative p-5 md:p-6">
        <p className="text-sm text-white/80">
          <span className="font-semibold text-lime">{countTitles(list)}</span>
          <span aria-hidden className="mx-2 text-white/40">/</span>
          {listCategory(list)}
        </p>
        <Heading className={`display mt-2 group-hover:text-lime ${large ? 'text-2xl md:text-[2rem]' : 'text-lg md:text-xl'}`}>{list.title}</Heading>
        {large && <p className="mt-2 line-clamp-2 max-w-xl text-[0.9375rem] text-white/80">{list.shortDescription}</p>}
        {list.status === 'review' && <p className="mt-2 text-sm text-warn">Under review</p>}
      </div>
    </Link>
  );
}
