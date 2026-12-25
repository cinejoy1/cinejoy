'use client';

import { RefreshCw } from 'lucide-react';

export default function LoadError({ message, onRetry }: { message?: string; onRetry: () => void }) {
  return (
    <div role="alert" className="py-20 px-6 text-center">
      <p className="text-white text-lg font-semibold">This content could not be loaded.</p>
      <p className="text-gray-400 text-sm mt-2 mb-6">
        {message || 'Please check your connection and try again.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#01FAFD] text-[#06080C] text-sm font-bold hover:bg-[#3FF9FB] transition-colors"
      >
        <RefreshCw className="w-4 h-4" />
        Try again
      </button>
    </div>
  );
}
