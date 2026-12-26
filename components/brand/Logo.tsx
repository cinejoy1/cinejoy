import { SITE_NAME } from '@/lib/site';
import { cn } from '@/lib/utils';

/**
 * TEMPORARY: the name as plain text, until the owner supplies the Cinejoy logo.
 * To use the real one, save it as public/brand/cinejoy-logo.svg (or .png) and
 * replace the <span> with:
 *   <Image src="/brand/cinejoy-logo.svg" alt={SITE_NAME} width={132} height={32} priority />
 * The header and the footer both use this component.
 */
export default function Logo({ className }: { className?: string }) {
  return <span className={cn('display text-[1.375rem] leading-none text-white', className)}>{SITE_NAME}</span>;
}
