'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, Compass, House, Menu, Search, WandSparkles } from 'lucide-react';
import Logo from '@/components/brand/Logo';
import MobileMenu from '@/components/layout/MobileMenu';
import SearchPalette from '@/components/search/SearchPalette';
import { isActive, MAIN_NAV } from '@/lib/nav';
import { useSaved } from '@/lib/use-saved';
import { cn } from '@/lib/utils';

const TABS = [
  { name: 'Home', href: '/', Icon: House },
  { name: 'Discover', href: '/discover', also: ['/genre', '/keyword', '/movies', '/tv'], Icon: Compass },
  { name: 'Picker', href: '/match', Icon: WandSparkles },
  { name: 'Watchlist', href: '/library', Icon: Bookmark },
];

export default function SiteHeader() {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState<'search' | 'menu' | null>(null);
  const saved = useSaved('watchlist')?.length || 0;
  const count = saved > 99 ? '99+' : saved;

  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
      if (target.closest('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return;
      event.preventDefault();
      setOpen('search');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const tab = (active: boolean) =>
    cn('relative flex flex-col items-center justify-center gap-1 text-xs font-medium', active ? 'text-lime' : 'text-soft');

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-ink/92 backdrop-blur-md">
        <div className="wrap flex h-15 items-center gap-6 lg:h-16 lg:gap-4 xl:gap-6">
          <Link href="/" prefetch={false} className="shrink-0"><Logo className="lg:h-10 xl:h-[3.25rem]" priority /></Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center">
              {MAIN_NAV.map((link) => {
                const active = isActive(link, pathname);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      prefetch={false}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative flex h-16 items-center px-2 text-[0.9375rem] font-medium whitespace-nowrap transition-colors xl:px-3.5',
                        active ? 'text-white after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:bg-lime xl:after:inset-x-3.5' : 'text-soft hover:text-white',
                      )}
                    >
                      {link.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen('search')}
              aria-haspopup="dialog"
              className="flex h-11 items-center gap-2.5 rounded-ctl border border-line bg-card px-3.5 text-[0.9375rem] text-soft transition-colors hover:border-lime/60 hover:text-white xl:w-60"
            >
              <Search aria-hidden className="size-[1.125rem] shrink-0" />
              Search
              <kbd aria-hidden className="ml-auto hidden rounded border border-line px-1.5 font-sans text-xs text-mute xl:block">/</kbd>
            </button>
            <Link
              href="/library"
              prefetch={false}
              aria-current={pathname === '/library' ? 'page' : undefined}
              className="hidden h-11 items-center gap-2 rounded-ctl px-3 text-[0.9375rem] font-medium text-soft transition-colors hover:bg-raised hover:text-white aria-[current]:text-lime lg:flex"
            >
              <Bookmark aria-hidden className="size-[1.125rem]" />
              Watchlist
              {saved > 0 && <span className="rounded-full bg-lime px-1.5 text-xs leading-5 font-bold text-ink tabular-nums">{count}</span>}
            </Link>
          </div>
        </div>
      </header>

      {/* Phones and tablets: the main destinations within reach of the thumb. */}
      <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-deep pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="mx-auto grid h-15 max-w-lg grid-cols-5">
          {TABS.map(({ Icon, ...link }) => {
            const active = isActive(link, pathname);
            return (
              <Link key={link.href} href={link.href} prefetch={false} aria-current={active ? 'page' : undefined} className={tab(active)}>
                <Icon aria-hidden className="size-5" />
                {link.name}
                {link.href === '/library' && saved > 0 && (
                  <span className="absolute top-1.5 left-1/2 ml-1.5 min-w-4 rounded-full bg-lime px-1 text-center text-[0.6875rem] leading-4 font-bold text-ink">{count}</span>
                )}
              </Link>
            );
          })}
          <button type="button" onClick={() => setOpen('menu')} aria-haspopup="dialog" className={tab(false)}>
            <Menu aria-hidden className="size-5" />
            Menu
          </button>
        </div>
      </nav>

      {open === 'search' && <SearchPalette onClose={() => setOpen(null)} />}
      {open === 'menu' && <MobileMenu pathname={pathname} onClose={() => setOpen(null)} />}
    </>
  );
}
