import Library from '@/components/Library';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Your Library',
  description: 'Your watchlist, favorites and recently viewed titles, saved in this browser.',
  path: '/library',
  index: false,
});

export default function LibraryPage() {
  return <Library />;
}
