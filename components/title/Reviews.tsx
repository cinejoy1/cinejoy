'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { catalogGet } from '@/lib/catalog-api';
import { formatDate } from '@/lib/format';
import type { MediaType, Page, Review } from '@/lib/tmdb-types';

function avatarUrl(path: string): string {
  // Some TMDB avatars are full Gravatar addresses with a leading slash.
  return path.startsWith('/http') ? path.slice(1) : `https://image.tmdb.org/t/p/w45${path}`;
}

function ReviewItem({ review, short }: { review: Review; short?: boolean }) {
  const { avatar_path, rating } = review.author_details;
  return (
    <article>
      <div className="flex items-center gap-3">
        {avatar_path ? (
          // eslint-disable-next-line @next/next/no-img-element -- avatars come from several hosts
          <img src={avatarUrl(avatar_path)} alt="" loading="lazy" className="size-10 rounded-full object-cover" />
        ) : (
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-raised font-semibold">{review.author.charAt(0).toUpperCase()}</span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{review.author}</p>
          <p className="text-sm text-mute">{formatDate(review.created_at, 'long')}</p>
        </div>
        {rating && (
          <p className="flex items-center gap-1 text-sm font-semibold">
            <Star aria-hidden className="size-3.5 fill-lime text-lime" />
            <span className="sr-only">Rating: </span>{rating}/10
          </p>
        )}
      </div>
      <p className={`mt-3 text-[0.9375rem] leading-relaxed break-words whitespace-pre-line text-soft ${short ? 'line-clamp-5' : ''}`}>{review.content}</p>
    </article>
  );
}

export default function Reviews({ type, id, first, total, pages }: {
  type: MediaType; id: number;
  /** The two reviews on the page. The others are requested when the dialog opens. */
  first: Review[]; total: number; pages: number;
}) {
  const [open, setOpen] = useState(false);
  const [reviews, setReviews] = useState(first);
  // How many pages of reviews are loaded. The two on the page can be all there are.
  const [page, setPage] = useState(total > first.length ? 0 : 1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  const loadMore = async () => {
    setStatus('loading');
    try {
      const next = await catalogGet<Page<Review>>(`${type}/${id}/reviews`, { page: page + 1 });
      setReviews((current) => [...current, ...next.results.filter((review) => !current.some((entry) => entry.id === review.id))]);
      setPage(page + 1);
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  };

  const show = () => {
    setOpen(true);
    if (page === 0 && status !== 'loading') loadMore();
  };

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {first.map((review) => (
          <div key={review.id} className="rounded-box border border-line bg-card p-5"><ReviewItem review={review} short /></div>
        ))}
      </div>
      <Button variant="secondary" aria-haspopup="dialog" onClick={show} className="mt-4">
        Read {total === 1 ? 'the full review' : `all ${total} reviews`}
      </Button>
      {open && (
        <Modal label="Reviews from TMDB" onClose={() => setOpen(false)} header>
          <div className="max-h-[min(80dvh,52rem)] overflow-y-auto overscroll-contain px-5 py-6">
            <div className="space-y-7 [&>*+*]:border-t [&>*+*]:border-line [&>*+*]:pt-7">
              {reviews.map((review) => <ReviewItem key={review.id} review={review} />)}
            </div>
            <div className="pt-8 text-center">
              {status === 'error' && <p role="alert" className="mb-3 text-sm text-warn">More reviews could not be loaded.</p>}
              {page < pages
                ? <Button variant="secondary" onClick={loadMore} disabled={status === 'loading'}>{status === 'loading' ? 'Loading…' : status === 'error' ? 'Try again' : 'Load more reviews'}</Button>
                : <p className="text-sm text-mute">That is every review.</p>}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
