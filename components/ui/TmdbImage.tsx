import { preload } from 'react-dom';
import { tmdbSrcSet } from '@/lib/images';
import { cn } from '@/lib/utils';

interface Props {
  src: string;
  alt: string;
  /** Fills the parent, which must be positioned. Otherwise give width and height. */
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  /** For pictures that are visible without scrolling. */
  priority?: boolean;
  className?: string;
}

/**
 * A TMDB picture, taken straight from TMDB in a fitting size. It never passes through
 * Vercel's image optimization. next/image is not used here because it writes 16 addresses
 * per picture into the page, and TMDB has only a few sizes. Our own pictures work too.
 */
export default function TmdbImage({ src, alt, fill, width, height, sizes, priority, className }: Props) {
  const srcSet = tmdbSrcSet(src);
  const imageSizes = srcSet && sizes;
  if (priority) preload(src, { as: 'image', imageSrcSet: srcSet, imageSizes });
  return (
    // eslint-disable-next-line @next/next/no-img-element -- see above
    <img
      alt={alt}
      width={width}
      height={height}
      loading={priority ? undefined : 'lazy'}
      decoding="async"
      className={cn('text-transparent', fill && 'absolute inset-0 size-full', className)}
      sizes={imageSizes}
      srcSet={srcSet}
      src={src}
    />
  );
}
