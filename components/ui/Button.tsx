import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const VARIANTS = {
  /** The one main action of a view. */
  primary: 'bg-lime text-ink hover:bg-lime-hi disabled:bg-raised disabled:text-mute',
  secondary: 'border border-line bg-card text-white hover:border-lime/60 hover:bg-raised aria-pressed:border-lime aria-pressed:text-lime',
  /** For use on top of pictures. */
  glass: 'border border-white/25 bg-black/50 text-white hover:border-white hover:bg-black/70 aria-pressed:border-lime aria-pressed:text-lime',
  ghost: 'text-soft hover:text-white hover:bg-raised',
  /** On the lime banner. */
  dark: 'bg-ink text-white hover:bg-raised',
};
const SIZES = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5 text-[0.9375rem]', lg: 'h-13 px-7 text-base', icon: 'size-11' };

interface Look {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
}

export function buttonClass({ variant = 'primary', size = 'md' }: Look = {}, className?: string) {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-ctl font-semibold whitespace-nowrap transition-colors [&_svg]:size-[1.125rem] [&_svg]:shrink-0',
    VARIANTS[variant], SIZES[size], className,
  );
}

export function Button({ variant, size, className, type = 'button', ...props }: ComponentProps<'button'> & Look) {
  return <button type={type} className={buttonClass({ variant, size }, className)} {...props} />;
}

/** Not loaded in advance: that costs a request for every link on every page. */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & Look) {
  return <Link prefetch={false} className={buttonClass({ variant, size }, className)} {...props} />;
}
