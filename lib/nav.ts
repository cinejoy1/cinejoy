// The site menu. The header, the phone menu and the footer all read it from here.
export interface NavLink {
  name: string;
  href: string;
  /** Other sections that belong to this menu item. */
  also?: string[];
}

export const MAIN_NAV: NavLink[] = [
  { name: 'Home', href: '/' },
  { name: 'Movies', href: '/movies' },
  { name: 'TV Shows', href: '/tv' },
  { name: 'Collections', href: '/list' },
  { name: 'Discover', href: '/discover', also: ['/genre', '/keyword'] },
  { name: 'Movie Picker', href: '/match' },
  { name: 'Blog', href: '/blog' },
];

export const INFO_NAV: NavLink[] = [
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
  { name: 'Privacy Policy', href: '/privacy' },
  { name: 'Terms of Service', href: '/terms' },
  { name: 'Cookie Policy', href: '/cookies' },
];

export function isActive({ href, also = [] }: NavLink, pathname: string): boolean {
  if (href === '/') return pathname === '/';
  return [href, ...also].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
