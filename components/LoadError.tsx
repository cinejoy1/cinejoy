'use client';

import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function LoadError({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-box border border-line bg-card px-6 py-12 text-center">
      <p className="display text-xl">This content could not be loaded.</p>
      <p className="mt-2 mb-6 text-soft">{message || 'Please check your connection and try again.'}</p>
      <Button onClick={onRetry}><RefreshCw aria-hidden />Try again</Button>
    </div>
  );
}
