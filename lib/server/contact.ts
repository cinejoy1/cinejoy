import 'server-only';
import type { ContactMessage } from '../contact';

function config() {
  const { RESEND_API_KEY: key, CONTACT_TO_EMAIL: to, CONTACT_FROM_EMAIL: from } = process.env;
  return key && to && from ? { key, to, from } : null;
}

export function isContactConfigured(): boolean {
  return config() !== null;
}

/** Sends the message by email. True only when the provider confirmed that it accepted it. */
export async function deliverContact({ name, email, message }: ContactMessage): Promise<boolean> {
  const settings = config();
  if (!settings) return false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${settings.key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: settings.from,
        to: [settings.to],
        reply_to: email,
        subject: `Contact form: ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
    const result = (await res.json().catch(() => null)) as { id?: string } | null;
    if (res.ok && result?.id) return true;
    // The status is enough to investigate. Never log the message or the key.
    console.error(`Contact email was refused (${res.status})`);
  } catch {
    console.error('Contact email could not be sent: no response from the provider');
  }
  return false;
}
