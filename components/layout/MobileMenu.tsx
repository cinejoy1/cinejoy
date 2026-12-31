'use client';

import Link from 'next/link';
import { isQuietPage } from '@/lib/ads';
import Modal from '@/components/ui/Modal';
import { INFO_NAV, isActive, MAIN_NAV } from '@/lib/nav';

export default function MobileMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  return (
    <Modal label="Menu" onClose={onClose} header className="mb-0 max-h-[88dvh] w-full max-w-none rounded-b-none border-x-0 border-b-0">
      <div className="overflow-y-auto px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <nav aria-label="Menu">
          <ul>
            {[...MAIN_NAV, { name: 'Watchlist', href: '/library' }].map((link) => (
              <li key={link.href} className="border-b border-line">
                <Link href={link.href} prefetch={false} onClick={onClose} aria-current={isActive(link, pathname) ? 'page' : undefined} className="display flex min-h-13 items-center text-xl aria-[current]:text-lime">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-5 grid grid-cols-2 gap-x-4">
            {INFO_NAV.map(({ name, href }) => {
              const className = 'flex min-h-11 items-center text-soft';
              // A page load takes the Social Bar off these pages.
              return <li key={href}>{isQuietPage(href) ? <a href={href} className={className}>{name}</a> : <Link href={href} prefetch={false} onClick={onClose} className={className}>{name}</Link>}</li>;
            })}
          </ul>
        </nav>
      </div>
    </Modal>
  );
}
