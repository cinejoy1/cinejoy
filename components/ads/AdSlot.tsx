import { AdsterraAd } from '@/components/AdsterraAd';
import { cn } from '@/lib/utils';

// Which banners stay is still the owner's decision (number 2). Every banner on
// the site goes through this component, so that decision needs one change here.
const BANNER_KEY = '8162f7b8c34974f34a974b6e7ecfc56c';

/** A labelled 300x250 banner. The space is reserved, so the page does not move when it loads. */
export default function AdSlot({ className }: { className?: string }) {
  return (
    <aside aria-label="Advertisement" className={cn('mx-auto w-[300px] max-w-full', className)}>
      <p className="mb-1.5 text-xs text-mute">Advertisement</p>
      <AdsterraAd adKey={BANNER_KEY} width={300} height={250} />
    </aside>
  );
}
