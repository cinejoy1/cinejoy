'use client';

import { useState } from 'react';
import { Link as LinkIcon, Check } from 'lucide-react';
import { copyText } from '@/lib/clipboard';

export function CopyLinkButton() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const handleCopy = async () => {
    setStatus((await copyText(window.location.href)) ? 'copied' : 'failed');
    setTimeout(() => setStatus('idle'), 2500);
  };

  return (
    <button 
      onClick={handleCopy}
      className="flex items-center gap-2 border border-white/10 bg-[#0A0E14]/50 backdrop-blur-sm px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-[#01FAFD] hover:border-[#01FAFD]/50 transition-colors"
    >
      {status === 'copied' ? <Check className="w-4 h-4 text-green-500" /> : <LinkIcon className="w-4 h-4" />}
      <span aria-live="polite">{status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : 'Copy Link'}</span>
    </button>
  );
}