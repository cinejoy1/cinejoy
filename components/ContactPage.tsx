'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Send } from 'lucide-react';
import { checkContact, CONTACT_LIMITS, type ContactErrors, type ContactMessage } from '@/lib/contact';

const EMPTY: ContactMessage = { name: '', email: '', message: '' };
const FIELD =
  'w-full px-4 py-3 bg-[#10151D] border rounded-xl text-white focus:outline-none focus:border-[#01FAFD] focus:ring-1 focus:ring-[#01FAFD]/50 transition-all placeholder:text-gray-600';
const LABEL = 'block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2';

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'failed'; text: string };

export default function ContactPage({ available }: { available: boolean }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const openedAt = useRef(0);
  const trap = useRef<HTMLInputElement>(null);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status.kind === 'sending') return;

    const check = checkContact({ ...values });
    setErrors(check.errors);
    const firstInvalid = Object.keys(check.errors)[0];
    if (firstInvalid) {
      setStatus({ kind: 'failed', text: 'Please correct the marked fields.' });
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...check.values, website: trap.current?.value, elapsed: Date.now() - openedAt.current }),
      });
      const result = await res.json().catch(() => null);
      if (res.ok && result?.ok) {
        setValues(EMPTY);
        setStatus({ kind: 'sent' });
        return;
      }
      setErrors(result?.fields || {});
      setStatus({ kind: 'failed', text: result?.error || 'Your message was not sent. Please try again later.' });
    } catch {
      setStatus({ kind: 'failed', text: 'We could not confirm that your message was sent. Check your connection and try again.' });
    }
  };

  const field = (name: keyof ContactMessage) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
    maxLength: CONTACT_LIMITS[name],
    disabled: !available,
    required: true,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
    className: `${FIELD} ${errors[name] ? 'border-red-500/70' : 'border-white/10'}`,
  });
  const errorText = (name: keyof ContactMessage) =>
    errors[name] && <p id={`contact-${name}-error`} className="mt-2 text-sm text-red-400">{errors[name]}</p>;

  return (
    <div className="min-h-screen bg-[#06080C] text-white flex items-center justify-center px-6 pt-32 pb-16 selection:bg-[#01FAFD] selection:text-[#06080C]">
      <div className="w-full max-w-3xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-3 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Get in Touch
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto">
            Have a question, a correction or feedback? Send us a message.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-[#0A0E14] rounded-2xl border border-white/5 shadow-2xl p-6 md:p-10">
          {!available && (
            <p className="mb-6 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
              The contact form is not available right now. Please come back later.
            </p>
          )}
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="contact-name" className={LABEL}>Name</label>
                <input type="text" autoComplete="name" placeholder="Your name" {...field('name')} />
                {errorText('name')}
              </div>
              <div>
                <label htmlFor="contact-email" className={LABEL}>Email</label>
                <input type="email" autoComplete="email" placeholder="you@example.com" {...field('email')} />
                {errorText('email')}
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className={LABEL}>Message</label>
              <textarea rows={6} placeholder="How can we help you?" {...field('message')} />
              {errorText('message')}
            </div>

            {/* Hidden from people. Only automated senders fill it in. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="contact-website">Leave this empty</label>
              <input id="contact-website" ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" />
            </div>

            <div role="status" aria-live="polite">
              {status.kind === 'sent' && (
                <p className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
                  Your message was sent. Thank you!
                </p>
              )}
              {status.kind === 'failed' && (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{status.text}</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <p className="text-xs text-gray-500 order-2 sm:order-1">
                Our{' '}
                <Link href="/privacy" className="text-[#01FAFD] hover:underline">
                  Privacy Policy
                </Link>{' '}
                explains how we use what you send.
              </p>
              <button
                type="submit"
                disabled={!available || status.kind === 'sending'}
                className="order-1 sm:order-2 inline-flex items-center justify-center gap-2 px-8 py-3 bg-[#01FAFD] text-[#06080C] font-bold uppercase tracking-wider text-sm rounded-xl hover:bg-[#3FF9FB] transition-all shadow-lg shadow-[#01FAFD]/20 hover:scale-[1.02] active:scale-95 w-full sm:w-auto disabled:opacity-50 disabled:pointer-events-none"
              >
                <Send className="w-4 h-4" />
                {status.kind === 'sending' ? 'Sending…' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
