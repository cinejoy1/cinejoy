import Breadcrumbs, { type Crumb } from './Breadcrumbs';

/** Title block at the top of pages that have no large picture. */
export default function PageHeader({ title, text, crumbs, children }: {
  title: React.ReactNode; text?: React.ReactNode; crumbs?: Crumb[]; children?: React.ReactNode;
}) {
  return (
    <header className="pt-6 pb-6 md:pt-9 md:pb-8">
      {crumbs && <Breadcrumbs items={crumbs} />}
      <h1 className="display text-[2rem] break-words md:text-5xl">{title}</h1>
      {text && <p className="mt-3 max-w-2xl text-base text-soft md:text-lg">{text}</p>}
      {children}
    </header>
  );
}
