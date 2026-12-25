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
    <main className="min-h-screen bg-[#06080C] text-white pt-32 text-center">
      <LoadError message="Our movie data source may be busy. Please try again in a moment." onRetry={retry} />
      <Link href="/" className="text-sm text-gray-400 hover:text-[#01FAFD] transition">
        Back to the homepage
      </Link>
    </main>
  );
}
