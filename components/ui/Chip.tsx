import Link from 'next/link';
import { cn } from '@/lib/utils';

const BASE = 'inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors';

export const chipClass = (active = false, className?: string) =>
  cn(BASE, active ? 'border-lime bg-lime text-ink' : 'border-line bg-card text-soft hover:border-lime/60 hover:text-white', className);

/** A genre, theme or shortcut. There are many on a page, so none is loaded in advance. */
export function ChipLink({ href, children, active }: { href: string; children: React.ReactNode; active?: boolean }) {
  return <Link href={href} prefetch={false} aria-current={active ? 'page' : undefined} className={chipClass(active)}>{children}</Link>;
}
