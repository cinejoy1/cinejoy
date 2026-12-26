'use client';

import { Suspense, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Newspaper, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { chipClass } from '@/components/ui/Chip';
import EmptyState from '@/components/ui/EmptyState';
import { useQuery } from '@/lib/use-query';

export interface BlogEntry {
  slug: string;
  category: string;
  tags: string[];
  /** Everything the search looks at, in lower case. */
  text: string;
  /** Made by the server, so the articles themselves are not sent to the browser. */
  card: React.ReactNode;
}

interface Props {
  feature: React.ReactNode;
  /** The article shown large on top. It is left out of the grid while it is there. */
  featureSlug?: string;
  entries: BlogEntry[];
  categories: { id: string; name: string }[];
  tags: string[];
}

function View({ feature, featureSlug, entries, categories, tags, category, tag, q, change }: Props & {
  category: string; tag: string; q: string; change: (part: Record<string, string>) => void;
}) {
  const [text, setText] = useState(q);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = Boolean(category || tag || q);
  const found = entries.filter((entry) =>
    (filtered || entry.slug !== featureSlug)
    && (!category || entry.category === category)
    && (!tag || entry.tags.some((name) => name.toLowerCase() === tag.toLowerCase()))
    && words.every((word) => entry.text.includes(word)));

  return (
    <>
      {!filtered && <section aria-label="Newest article" className="mb-10 md:mb-14">{feature}</section>}
      <div className="mb-4 flex flex-wrap items-center gap-2.5 border-t border-line/70 pt-7">
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!category} onClick={() => change({ category: '' })} className={chipClass(!category)}>All articles</button>
          {categories.map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={category === id} onClick={() => change({ category: id })} className={chipClass(category === id)}>{name}</button>
          ))}
        </div>
        <form role="search" className="relative w-full sm:ml-auto sm:w-72" onSubmit={(event) => { event.preventDefault(); change({ q: text.trim() }); }}>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-[1.125rem] -translate-y-1/2 text-mute" />
          <input type="text" enterKeyHint="search" maxLength={80} aria-label="Search articles" placeholder="Search articles" value={text} onChange={(event) => setText(event.target.value)} className="field w-full pr-11 pl-11" />
          {text && <button type="button" aria-label="Clear search" onClick={() => { setText(''); change({ q: '' }); }} className="absolute top-0 right-0 grid size-11 place-items-center text-soft hover:text-lime"><X aria-hidden className="size-4" /></button>}
        </form>
      </div>
      <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="text-mute">Tags</span>
        {[...tags, ...(tag && !tags.some((name) => name.toLowerCase() === tag.toLowerCase()) ? [tag] : [])].map((name) => {
          const on = name.toLowerCase() === tag.toLowerCase();
          return <button key={name} type="button" aria-pressed={on} onClick={() => change({ tag: on ? '' : name })} className={`inline-flex items-center gap-1 py-1.5 ${on ? 'font-semibold text-lime' : 'text-soft hover:text-white'}`}>{name}{on && <X aria-hidden className="size-3.5" />}</button>;
        })}
      </div>
      <p role="status" className="sr-only">{found.length} articles</p>
      {found.length > 0 ? (
        <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">{found.map(({ slug, card }) => <div key={slug}>{card}</div>)}</div>
      ) : (
        <EmptyState Icon={Newspaper} title="No articles match" text="Try another word, or go back to all articles.">
          <Button variant="secondary" onClick={() => { setText(''); change({ category: '', tag: '', q: '' }); }}>Show all articles</Button>
        </EmptyState>
      )}
    </>
  );
}

function Interactive(props: Props) {
  const params = useQuery();
  const pathname = usePathname();
  const change = (part: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [name, value] of Object.entries(part)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    window.history.pushState(null, '', next.size ? `${pathname}?${next}` : pathname);
  };
  const category = props.categories.find(({ id }) => id === params.get('category'))?.id || '';
  return <View {...props} category={category} tag={(params.get('tag') || '').slice(0, 80)} q={(params.get('q') || '').slice(0, 80)} change={change} />;
}

/** Category, tag and search are in the address, like the filters of the movie pages. */
export default function BlogBrowser(props: Props) {
  return (
    <Suspense fallback={<View {...props} category="" tag="" q="" change={() => {}} />}>
      <Interactive {...props} />
    </Suspense>
  );
}
