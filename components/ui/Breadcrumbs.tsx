import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  label: string;
  /** Left out for the current page, and for steps that have no page. */
  href?: string;
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ label: 'Home', href: '/' }, ...items];
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex min-w-0 items-center gap-1.5 text-sm text-soft">
        {all.map((item, index) => {
          const current = index === all.length - 1;
          return (
            <li key={item.label} className={`flex items-center gap-1.5 ${current ? 'min-w-0' : 'shrink-0'}`}>
              {index > 0 && <ChevronRight aria-hidden className="size-3.5 shrink-0 text-mute" />}
              {current
                ? <span aria-current="page" className="truncate text-white">{item.label}</span>
                : item.href ? <Link href={item.href} prefetch={false} className="py-1 hover:text-lime">{item.label}</Link> : <span>{item.label}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
