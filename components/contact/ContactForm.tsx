'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { checkContact, CONTACT_LIMITS, type ContactErrors, type ContactMessage } from '@/lib/contact';

const EMPTY: ContactMessage = { name: '', email: '', message: '' };
const FIELD = 'w-full rounded-ctl border bg-card px-4 py-3 text-white transition-colors focus:border-lime focus:outline-none disabled:opacity-60';
const LABEL = 'mb-1.5 block text-sm font-semibold';

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'failed'; text: string };

export default function ContactForm({ available }: { available: boolean }) {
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
    className: `${FIELD} ${errors[name] ? 'border-warn' : 'border-line'}`,
  });
  const errorText = (name: keyof ContactMessage) =>
    errors[name] && <p id={`contact-${name}-error`} className="mt-2 text-sm text-warn">{errors[name]}</p>;

  return (
    <div>
      {!available && (
        <p role="note" className="mb-6 rounded-box border border-warn/40 bg-warn/8 px-4 py-3 text-[0.9375rem] text-white/85">
          The contact form is not available right now. Please come back later.
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className={LABEL}>Name</label>
            <input type="text" autoComplete="name" {...field('name')} />
            {errorText('name')}
          </div>
          <div>
            <label htmlFor="contact-email" className={LABEL}>Email</label>
            <input type="email" autoComplete="email" {...field('email')} />
            {errorText('email')}
          </div>
        </div>
        <div>
          <label htmlFor="contact-message" className={LABEL}>Message</label>
          <textarea rows={7} {...field('message')} />
          {errorText('message')}
        </div>

        {/* Hidden from people. Only automated senders fill it in. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="contact-website">Leave this empty</label>
          <input id="contact-website" ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <div role="status" aria-live="polite">
          {status.kind === 'sent' && <p className="rounded-box border border-lime/40 bg-lime/8 px-4 py-3 text-lime">Your message was sent. Thank you!</p>}
          {status.kind === 'failed' && <p className="rounded-box border border-warn/40 bg-warn/8 px-4 py-3 text-warn">{status.text}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-soft">
            Our <Link prefetch={false} href="/privacy" className="text-lime underline underline-offset-2 hover:text-lime-hi">Privacy Policy</Link> explains how we use what you send.
          </p>
          <Button type="submit" disabled={!available || status.kind === 'sending'} className="max-sm:w-full">
            <Send aria-hidden />{status.kind === 'sending' ? 'Sending…' : 'Send message'}
          </Button>
        </div>
      </form>
    </div>
  );
}
