'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
  /** Size and background of the box. */
  className?: string;
  /** Shows a bar with the label and the close button. Without it, only the button is shown. */
  header?: boolean;
  onKeyDown?: React.KeyboardEventHandler;
}

/**
 * Uses the browser's own dialog. It keeps the keyboard inside, closes with Escape
 * and returns the focus to the button that opened it.
 */
export default function Modal({ label, onClose, children, className, header, onKeyDown }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const close = (
    <button type="button" onClick={onClose} aria-label="Close" className={cn('grid size-11 place-items-center rounded-full text-soft transition-colors hover:text-lime', !header && 'absolute top-2 right-2 z-10 bg-black/70 text-white')}>
      <X aria-hidden className="size-5" />
    </button>
  );

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={cn('modal w-[min(48rem,calc(100vw-1.5rem))] rounded-box border border-line bg-deep', className)}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A click on the dialog element itself is a click on the area around the box.
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="relative flex max-h-[inherit] flex-col">
        {header ? (
          <div className="flex shrink-0 items-center justify-between border-b border-line py-1.5 pr-2 pl-5">
            <h2 className="display truncate text-lg">{label}</h2>
            {close}
          </div>
        ) : close}
        {children}
      </div>
    </dialog>
  );
}
