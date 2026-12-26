import PageHeader from '@/components/ui/PageHeader';

/** Plain reading layout of the About and legal pages. */
export default function InfoPage({ title, updated, intro, children }: {
  title: string; updated?: string; intro: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="wrap">
      <div className="mx-auto max-w-3xl">
        <PageHeader title={title} crumbs={[{ label: title }]}>
          {updated && <p className="mt-3 text-sm text-mute">Last updated: {updated}</p>}
        </PageHeader>
        <div className="prose-cj pb-6 [&_.lead]:mb-8">
          <div className="lead">{intro}</div>
          {children}
        </div>
      </div>
    </div>
  );
}
