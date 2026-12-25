import BrowseTitles from '@/components/BrowseTitles';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Browse Movies by Genre, Year & Rating',
  description: 'Browse popular, top rated and new movies. Filter by genre, release year and language to find something to watch.',
  path: '/movies',
});

export default function MoviesPage() {
  return <BrowseTitles type="movie" />;
}
