import Library from '@/components/library/Library';
import PageHeader from '@/components/ui/PageHeader';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Your Watchlist',
  description: 'Your watchlist, favorites and recently viewed titles, saved in this browser.',
  path: '/library',
  index: false,
});

export default function LibraryPage() {
  return (
    <div className="wrap">
      <PageHeader title="Your watchlist" text="Saved in this browser only, without an account. Clearing your browser data also clears these lists." />
      <Library />
    </div>
  );
}
