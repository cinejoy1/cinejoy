import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface Props {
  title: string;
  text?: string;
  /** "See all" link. The label should name the target, such as "All collections". */
  more?: { href: string; label: string };
  id?: string;
}

export default function SectionHeading({ title, text, more, id }: Props) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 md:mb-6">
      <div>
        <h2 id={id} className="display text-[1.375rem] md:text-[1.75rem]">{title}</h2>
        {text && <p className="mt-1.5 max-w-2xl text-[0.9375rem] text-soft">{text}</p>}
      </div>
      {more && (
        <Link href={more.href} prefetch={false} className="group inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-lime hover:text-lime-hi">
          {more.label}
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
