import Link from 'next/link';
import { isQuietPage } from '@/lib/ads';
import Logo from '@/components/brand/Logo';
import { INFO_NAV, MAIN_NAV, type NavLink } from '@/lib/nav';
import { featuredLists, listHref } from '@/lib/content';
import { SITE_NAME } from '@/lib/site';

function Column({ title, links }: { title: string; links: NavLink[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      <ul className="mt-3">
        {links.map(({ name, href }) => {
          const className = 'inline-block py-1.5 text-[0.9375rem] text-soft transition-colors hover:text-lime';
          // A page load takes the Social Bar off these pages.
          return <li key={href}>{isQuietPage(href) ? <a href={href} className={className}>{name}</a> : <Link href={href} prefetch={false} className={className}>{name}</Link>}</li>;
        })}
      </ul>
    </nav>
  );
}

export default function SiteFooter() {
  const collections = featuredLists.slice(0, 5).map((list) => ({ name: list.title.replace(/:.*/, '').replace(/^\d+ .* After /, 'Movies like '), href: listHref(list) }));
  return (
    <footer className="mt-10 border-t border-line bg-deep md:mt-16">
      <div className="wrap py-10 md:py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] lg:grid-cols-[1.5fr_2.5fr]">
          <div>
            <Logo className="-ml-1 h-20 md:h-24" />
            <p className="mt-4 max-w-xs text-[0.9375rem] text-soft">
              A guide to movies and TV shows: what is worth watching, who made it, and what to put on next.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            <Column title="Explore" links={[...MAIN_NAV, { name: 'Watchlist', href: '/library' }]} />
            <Column title="Popular collections" links={collections} />
            <Column title={`About ${SITE_NAME}`} links={INFO_NAV} />
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-sm text-mute md:flex-row md:justify-between md:gap-8">
          <p>© {new Date().getFullYear()} {SITE_NAME}</p>
          <p className="max-w-2xl md:text-right">
            This product uses the <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-lime">TMDB</a> API but is not endorsed or certified by TMDB.
          </p>
        </div>
      </div>
    </footer>
  );
}
