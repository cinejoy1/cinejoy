'use client';

import { useState } from 'react';

/** Long text that starts shortened. All of it is in the page, so search engines can read it. */
export default function ReadMore({ text, limit = 420, className }: { text: string; limit?: number; className?: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > limit;
  return (
    <div>
      <p className={`whitespace-pre-line ${long && !open ? 'line-clamp-5' : ''} ${className || ''}`}>{text}</p>
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2 py-1 text-sm font-semibold text-lime hover:text-lime-hi">
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}
