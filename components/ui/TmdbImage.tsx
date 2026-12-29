'use client';

import Image, { type ImageLoaderProps, type ImageProps } from 'next/image';
import { TMDB_IMAGES, tmdbImageFor } from '@/lib/images';

const loader = ({ src, width }: ImageLoaderProps) => tmdbImageFor(src, width);

/**
 * next/image for TMDB pictures. The browser takes them straight from TMDB in a fitting
 * size, so they never pass through Vercel's image optimization. Our own pictures keep
 * the normal way.
 */
export default function TmdbImage(props: Omit<ImageProps, 'src' | 'loader'> & { src: string }) {
  const { alt, ...rest } = props;
  return <Image {...rest} alt={alt} loader={props.src.startsWith(TMDB_IMAGES) ? loader : undefined} />;
}
