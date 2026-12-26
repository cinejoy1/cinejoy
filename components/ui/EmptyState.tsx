import type { LucideIcon } from 'lucide-react';

export default function EmptyState({ Icon, title, text, children }: {
  Icon: LucideIcon; title: string; text: string; children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-box border border-dashed border-line px-6 py-14 text-center md:py-20">
      <Icon aria-hidden className="size-9 text-lime" strokeWidth={1.5} />
      <p className="display mt-5 text-xl">{title}</p>
      <p className="mt-2 max-w-md text-soft">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
