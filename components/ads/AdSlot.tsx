import { AdsterraAd } from '@/components/AdsterraAd';
import { cn } from '@/lib/utils';

// Every banner on the site goes through this component. The Adsterra code itself is in AdsterraAd.

/** A labelled 300x250 banner. The space is reserved, so the page does not move when it loads. */
export default function AdSlot({ className }: { className?: string }) {
  return (
    <aside aria-label="Advertisement" className={cn('mx-auto w-[300px] max-w-full', className)}>
      <p className="mb-1.5 text-xs text-mute">Advertisement</p>
      <AdsterraAd width={300} height={250} />
    </aside>
  );
}
