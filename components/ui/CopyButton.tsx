'use client';

import { useState } from 'react';
import { Check, Copy, Link as LinkIcon } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import { copyText } from '@/lib/clipboard';

/** Copies the given text, or the address of the page. Reports honestly when the browser refuses. */
export default function CopyButton({ text, label, variant = 'secondary', iconOnly }: {
  text?: string; label: string; variant?: 'secondary' | 'glass' | 'ghost'; iconOnly?: boolean;
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    setStatus((await copyText(text ?? window.location.href)) ? 'copied' : 'failed');
    setTimeout(() => setStatus('idle'), 2500);
  };
  const Icon = status === 'copied' ? Check : text ? Copy : LinkIcon;
  const now = status === 'copied' ? 'Copied' : status === 'failed' ? 'Copying failed' : label;
  return (
    <button type="button" onClick={copy} title={now} aria-label={iconOnly ? now : undefined} className={buttonClass({ variant, size: iconOnly ? 'icon' : 'md' })}>
      <Icon aria-hidden className={status === 'copied' ? 'text-lime' : ''} />
      <span aria-live="polite" className={iconOnly ? 'sr-only' : ''}>{now}</span>
    </button>
  );
}
