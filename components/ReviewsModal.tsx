'use client';

import { useEffect, useState } from 'react';
import { catalogGet } from '@/lib/catalog-api';
import { formatDate } from '@/lib/format';
import type { MediaType, Page, Review } from '@/lib/tmdb-types';

function avatarUrl(path: string | null): string {
  if (!path) return '';
  // Some TMDB avatars are full Gravatar addresses with a leading slash.
  return path.startsWith('/http') ? path.slice(1) : `https://image.tmdb.org/t/p/w45${path}`;
}

interface Props {
  type: MediaType;
  id: number;
  firstPage: Page<Review>;
  onClose: () => void;
}

export function ReviewsModal({ type, id, firstPage, onClose }: Props) {
  const [reviews, setReviews] = useState(firstPage.results);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const hasMore = page < firstPage.total_pages;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const loadMore = async () => {
    setStatus('loading');
    try {
      const next = await catalogGet<Page<Review>>(`${type}/${id}/reviews`, { page: page + 1 });
      setReviews((current) => [...current, ...next.results.filter((r) => !current.some((c) => c.id === r.id))]);
      setPage(page + 1);
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-2 md:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="User reviews" className="relative w-full max-w-3xl max-h-[80vh] bg-[#0A0E14] rounded-2xl border border-white/10 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-[#0A0E14] border-b border-white/5 p-3 md:p-4 flex justify-between items-center z-10">
          <h2 className="text-lg md:text-xl font-bold text-white">User Reviews</h2>
          <button onClick={onClose} aria-label="Close reviews" className="text-gray-400 hover:text-[#01FAFD] transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6 max-h-[calc(80vh-60px)]">
          {reviews.map((review) => (
            <article key={review.id} className="border-b border-white/5 pb-4 md:pb-6 last:border-0">
              <div className="flex items-center gap-3 mb-3">
                {review.author_details.avatar_path ? (
                  // eslint-disable-next-line @next/next/no-img-element -- avatars come from several hosts
                  <img src={avatarUrl(review.author_details.avatar_path)} alt="" loading="lazy" className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#10151D] flex items-center justify-center">
                    <span className="text-white font-bold text-sm">{review.author.charAt(0).toUpperCase()}</span>
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-semibold text-white text-sm md:text-base">{review.author}</p>
                  <p className="text-xs text-gray-500">{formatDate(review.created_at, 'long')}</p>
                </div>
                {review.author_details.rating && (
                  <span className="bg-yellow-500/10 px-2 py-1 rounded-full text-white text-xs font-bold">
                    <span className="text-yellow-500">★</span> {review.author_details.rating}/10
                  </span>
                )}
              </div>
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">{review.content}</p>
            </article>
          ))}
          <div className="text-center py-2">
            {status === 'error' && <p role="alert" className="text-sm text-gray-400 mb-3">More reviews could not be loaded.</p>}
            {hasMore ? (
              <button onClick={loadMore} disabled={status === 'loading'} className="px-5 py-2 rounded-full border border-white/10 text-sm font-semibold text-white hover:border-[#01FAFD]/50 disabled:opacity-60">
                {status === 'loading' ? 'Loading…' : status === 'error' ? 'Try again' : 'Load more reviews'}
              </button>
            ) : (
              <p className="text-gray-500 text-sm">End of reviews</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
