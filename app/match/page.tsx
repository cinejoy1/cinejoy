import { Suspense } from 'react';
import MoviePicker from '@/components/picker/MoviePicker';
import PageHeader from '@/components/ui/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Movie Picker: Find Something to Watch Tonight',
  description: 'Answer a few quick questions about your mood, favorite genres and time, and get movie and TV show suggestions that fit.',
  path: '/match',
});

export default function MatchPage() {
  return (
    <div className="wrap">
      <PageHeader title="Movie Picker" text="Answer what you like and skip the rest. You get one suggestion at a time, with the reason for it." crumbs={[{ label: 'Movie Picker' }]} />
      <Suspense fallback={<div className="max-w-3xl"><Skeleton className="h-96" /></div>}>
        <MoviePicker />
      </Suspense>
    </div>
  );
}
