// Contact form rules, shared by the form and the API so both give the same answer.
export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactMessage, string>>;

export const CONTACT_LIMITS = { name: 100, email: 254, message: 5000 };

export function checkContact(input: Record<string, unknown>): { values: ContactMessage; errors: ContactErrors } {
  const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  // Line breaks in the name would end up in the subject line.
  const values = { name: text(input.name).replace(/\s+/g, ' '), email: text(input.email), message: text(input.message) };
  const errors: ContactErrors = {};

  if (!values.name) errors.name = 'Please enter your name.';
  else if (values.name.length > CONTACT_LIMITS.name) errors.name = `Please use at most ${CONTACT_LIMITS.name} characters.`;

  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(values.email) || values.email.length > CONTACT_LIMITS.email) {
    errors.email = 'Please enter a valid email address.';
  }

  if (values.message.length < 10) errors.message = 'Please write at least 10 characters.';
  else if (values.message.length > CONTACT_LIMITS.message) errors.message = `Please use at most ${CONTACT_LIMITS.message} characters.`;

  return { values, errors };
}
