'use client';

import { useSearchParams } from 'next/navigation';

const EMPTY = new URLSearchParams();

/** The part of the address after "?". Next.js types it as possibly missing because the /pages folder is in use. */
export function useQuery(): Pick<URLSearchParams, 'get' | 'toString'> {
  return useSearchParams() ?? EMPTY;
}
