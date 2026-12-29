import 'server-only';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import PersonPage from '@/components/person/PersonPage';
import { idFromSlug, personHref } from '../links';
import { notFoundMetadata, pageMetadata } from '../metadata';
import type { PersonRole } from '../person-roles';
import { getPerson } from './people';

type Props = { params: Promise<{ slug: string }> };

const ROLE_TEXT: Record<PersonRole, { label: string; fallback: string }> = {
  actor: { label: 'Actor', fallback: 'acting credits' },
  director: { label: 'Director', fallback: 'directing credits' },
  writer: { label: 'Writer', fallback: 'writing credits' },
  producer: { label: 'Producer', fallback: 'producing credits' },
  sound: { label: 'Sound & Music', fallback: 'sound and music credits' },
  camera: { label: 'Cinematographer', fallback: 'camera credits' },
  editor: { label: 'Editor', fallback: 'editing credits' },
};

/** The seven people sections differ only by role, so they share this code. */
export function createPersonPage(role: PersonRole) {
  const { label, fallback } = ROLE_TEXT[role];

  async function load({ params }: Props) {
    const id = idFromSlug((await params).slug);
    return id ? getPerson(id) : null;
  }

  async function generateMetadata(props: Props): Promise<Metadata> {
    const data = await load(props);
    if (!data) return notFoundMetadata;
    const { person } = data;
    return pageMetadata({
      title: `${person.name} (${label}): Movies & TV Shows`,
      description: person.biography || `${person.name}: movies, TV shows and ${fallback}, with biography and filmography.`,
      path: personHref(person),
      type: 'profile',
      image: person.profile_path
        ? { url: `https://image.tmdb.org/t/p/h632${person.profile_path}`, alt: person.name }
        : undefined,
    });
  }

  async function Page(props: Props) {
    const data = await load(props);
    if (!data) notFound();
    // One address per person, in the section they are best known for.
    const href = personHref(data.person);
    if (href !== `/${role}/${(await props.params).slug}`) permanentRedirect(href);
    return <PersonPage {...data} role={role} />;
  }

  return { generateMetadata, Page };
}
