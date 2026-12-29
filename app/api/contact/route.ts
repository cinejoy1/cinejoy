import type { NextRequest } from 'next/server';
import { checkContact } from '@/lib/contact';
import { deliverContact, isContactConfigured } from '@/lib/server/contact';

export const maxDuration = 20;

const MAX_BODY = 20_000;
const MIN_FILL_MS = 2000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

// Kept in memory, so each server instance counts separately. This slows down
// simple abuse; a firewall rule is the place for a strict limit.
const attempts = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  for (const [key, times] of attempts) {
    if (times[times.length - 1] < now - WINDOW_MS) attempts.delete(key);
  }
  const recent = (attempts.get(ip) || []).filter((time) => time > now - WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  attempts.set(ip, [...recent, now]);
  return false;
}

function reply(status: number, body: object) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

function isSameSite(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!isSameSite(request)) return reply(403, { error: 'This request is not allowed.' });
  if (!isContactConfigured()) {
    return reply(503, { error: 'The contact form is not available right now. Your message was not sent.' });
  }
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return reply(415, { error: 'Unsupported format.' });
  }
  if (Number(request.headers.get('content-length')) > MAX_BODY) return reply(413, { error: 'Your message is too long.' });

  let input: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return reply(413, { error: 'Your message is too long.' });
    const data: unknown = JSON.parse(text);
    if (!data || typeof data !== 'object') throw new Error();
    input = data as Record<string, unknown>;
  } catch {
    return reply(400, { error: 'Your message could not be read. It was not sent.' });
  }

  const { values, errors } = checkContact(input);
  if (Object.keys(errors).length) return reply(400, { error: 'Please correct the marked fields.', fields: errors });

  // People never see the "website" field and need more than two seconds to write.
  if (input.website || !(Number(input.elapsed) >= MIN_FILL_MS)) {
    return reply(400, { error: 'Your message looked automated and was not sent. Please wait a moment and try again.' });
  }

  const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (isRateLimited(ip)) {
    return reply(429, { error: 'You have sent several messages already. Please try again in 10 minutes.' });
  }

  if (await deliverContact(values)) return reply(200, { ok: true });
  return reply(502, { error: 'We could not confirm that your message was sent. Please try again later.' });
}
