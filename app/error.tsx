'use client';

import { startTransition, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LoadError from '@/components/LoadError';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  // reset() alone would only show the same failed server result again.
  const retry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <div className="wrap max-w-2xl py-20 text-center md:py-28">
      <LoadError message="Our movie data source may be busy. Please try again in a moment." onRetry={retry} />
      <Link prefetch={false} href="/" className="mt-6 inline-block py-2 font-semibold text-soft hover:text-lime">Back to the homepage</Link>
    </div>
  );
}
