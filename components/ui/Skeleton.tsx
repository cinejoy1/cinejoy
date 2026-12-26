import { cn } from '@/lib/utils';

export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn('animate-shimmer rounded-art bg-raised', className)} />
);

/** Same size as a grid of title cards, so nothing moves when the titles arrive. */
export function CardGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading titles" className="poster-grid">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <Skeleton className="aspect-[2/3]" />
          <Skeleton className="mt-3 h-4 w-4/5 rounded" />
          <Skeleton className="mt-2 h-3.5 w-2/5 rounded" />
        </div>
      ))}
    </div>
  );
}
