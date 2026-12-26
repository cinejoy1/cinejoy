'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

/** Opens a YouTube trailer. Nothing is loaded from YouTube before the click. */
export default function TrailerButton({ videoKey, title, label = 'Watch trailer', variant = 'secondary', className, children }: {
  videoKey: string; title: string; label?: string; variant?: 'secondary' | 'glass';
  className?: string; children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} aria-label={children ? `Play: ${label}` : undefined} className={children ? className : buttonClass({ variant }, className)}>
        {children || <><Play aria-hidden className="fill-current" />{label}</>}
      </button>
      {open && (
        <Modal label={`${title}: trailer`} onClose={() => setOpen(false)} className="w-[min(72rem,calc(100vw-1.5rem),calc((100dvh-3rem)*16/9))] overflow-hidden bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&rel=0`}
            title={`${title} trailer`}
            className="aspect-video w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </Modal>
      )}
    </>
  );
}
