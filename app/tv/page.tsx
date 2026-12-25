import BrowseTitles from '@/components/BrowseTitles';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Browse TV Shows by Genre, Year & Rating',
  description: 'Browse popular, top rated and new TV shows. Filter by genre, first air year and language to find your next series.',
  path: '/tv',
});

export default function TVPage() {
  return <BrowseTitles type="tv" />;
}
