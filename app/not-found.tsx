import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/Button';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'This page does not exist, or it has moved.',
};

export default function NotFound() {
  return (
    <div className="wrap grid min-h-[70vh] content-center py-16">
      <p className="display text-[5.5rem] leading-none text-lime md:text-[9rem]">404</p>
      <h1 className="display mt-4 text-3xl md:text-5xl">This scene was cut</h1>
      <p className="mt-4 max-w-md text-lg text-soft">The page you are looking for does not exist, or it has moved. Try a search, or start again from the homepage.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/">Go to the homepage</ButtonLink>
        <ButtonLink href="/search" variant="secondary">Search</ButtonLink>
        <ButtonLink href="/movies" variant="secondary">Browse movies</ButtonLink>
      </div>
    </div>
  );
}
