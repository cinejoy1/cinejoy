import Image from 'next/image';
import logo from '@/public/brand/cinejoy-logo.webp';
import { SITE_NAME } from '@/lib/site';
import { cn } from '@/lib/utils';

/** The Cinejoy logo. The header and the footer both use it; set the height with className. */
export default function Logo({ className, priority }: { className?: string; priority?: boolean }) {
  return <Image src={logo} alt={SITE_NAME} unoptimized priority={priority} className={cn('h-12 w-auto bg-transparent', className)} />;
}
