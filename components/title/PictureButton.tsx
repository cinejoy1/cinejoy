'use client';

import { useState } from 'react';
import TmdbImage from '@/components/ui/TmdbImage';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { tmdbImage } from '@/lib/images';
import { cn } from '@/lib/utils';

/** A picture that opens large. Arrow keys and buttons move through the others. */
export default function PictureButton({ name, poster, scenes, start = 0, label, className, children }: {
  /** The title. The pictures are its poster, when there is one, and then its scenes. */
  name: string; poster: string | null; scenes: string[];
  start?: number; label: string; className?: string; children: React.ReactNode;
}) {
  const pictures = [
    ...(poster ? [{ src: tmdbImage(poster, 'w780'), alt: `${name} poster` }] : []),
    ...scenes.map((scene, index) => ({ src: tmdbImage(scene, 'w1280'), alt: `${name}, picture ${index + 1}` })),
  ];
  const [index, setIndex] = useState<number | null>(null);
  const move = (step: number) => setIndex((current) => ((current ?? 0) + step + pictures.length) % pictures.length);
  const picture = index === null ? null : pictures[index];

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={label} onClick={() => setIndex(start)} className={cn('block cursor-zoom-in', className)}>
        {children}
      </button>
      {picture && (
        <Modal
          label="Pictures"
          onClose={() => setIndex(null)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') move(-1);
            if (event.key === 'ArrowRight') move(1);
          }}
          className="w-[min(80rem,calc(100vw-1.5rem))] bg-black"
        >
          <div>
            <div className="relative h-[min(76dvh,46rem)]">
              <TmdbImage key={picture.src} src={picture.src} alt={picture.alt} fill sizes="100vw" className="bg-black object-contain" />
            </div>
            {pictures.length > 1 && (
              <div className="flex items-center justify-center gap-4 border-t border-line p-2">
                <button type="button" aria-label="Previous picture" onClick={() => move(-1)} className={buttonClass({ variant: 'ghost', size: 'icon' })}><ChevronLeft aria-hidden /></button>
                <p aria-live="polite" className="text-sm text-soft tabular-nums">{index! + 1} of {pictures.length}</p>
                <button type="button" aria-label="Next picture" onClick={() => move(1)} className={buttonClass({ variant: 'ghost', size: 'icon' })}><ChevronRight aria-hidden /></button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
