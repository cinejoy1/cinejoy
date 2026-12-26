export type PersonRole = 'actor' | 'director' | 'writer' | 'producer' | 'sound' | 'camera' | 'editor';

export const PERSON_ROLES: PersonRole[] = ['actor', 'director', 'writer', 'producer', 'sound', 'camera', 'editor'];

/** Section a credit belongs to. "Director of Photography" is camera, not directing. */
export function roleOf(credit: { job?: string; character?: string }): PersonRole | null {
  if (!credit.job) return 'actor';
  const job = credit.job.toLowerCase();
  if (job.includes('photography') || job.includes('camera') || job.includes('cinematograph')) return 'camera';
  if (job === 'director' || job === 'co-director' || job === 'series director') return 'director';
  if (/writer|screenplay|story|teleplay|author|novel/.test(job)) return 'writer';
  if (job.includes('producer')) return 'producer';
  if (/sound|music|composer|songs/.test(job)) return 'sound';
  if (/\beditor\b|editing/.test(job)) return 'editor';
  return null;
}

export const ROLE_NAMES: Record<PersonRole, string> = {
  actor: 'Acting', director: 'Directing', writer: 'Writing', producer: 'Producing',
  sound: 'Sound & Music', camera: 'Cinematography', editor: 'Editing',
};
