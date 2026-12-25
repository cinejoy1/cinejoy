import { MovieMatchClient } from '@/components/MovieMatchClient';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Movie Match - Find a Movie for Tonight',
  description: 'Answer a few quick questions about your mood, favorite genres and time, and get movie suggestions that fit.',
  path: '/match',
});

export default function MatchPage() {
  return <MovieMatchClient />;
}
