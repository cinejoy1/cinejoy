'use client';

import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import FilterBar from '@/components/browse/FilterBar';
import TitleResults from '@/components/browse/TitleResults';
import { buildSources, feedKey, filterQuery, readFilters, type BrowseScope, type Filters } from '@/lib/browse';
import type { FirstPages } from '@/lib/title-feed';
import { useQuery } from '@/lib/use-query';

interface Props {
  scope: BrowseScope;
  /** First page of results without filters, loaded by the server. */
  first?: FirstPages | null;
  searchable?: boolean;
  /** Search text from the path, on the search page. */
  query?: string;
}

function View({ scope, first, searchable, query, filters, onChange }: Props & { filters: Filters; onChange: (next: Filters) => void }) {
  const sources = buildSources(scope, filters);
  const reset = () => onChange({ ...readFilters(new URLSearchParams(), scope, query), type: filters.type, q: filters.q });
  return (
    <>
      {!scope.people && <FilterBar key={filters.q} scope={scope} filters={filters} onChange={onChange} searchable={searchable} />}
      <TitleResults
        key={feedKey(sources, filters.q ? 'relevance' : filters.sort)}
        scope={scope} filters={filters} sources={sources} first={first} onReset={reset}
      />
    </>
  );
}

function Interactive(props: Props) {
  const { scope, query } = props;
  const pathname = usePathname();
  const params = useQuery();
  const filters = readFilters(params, scope, query);

  // Next.js follows this change of the address without asking the server again.
  const change = (next: Filters) => {
    const text = new URLSearchParams(filterQuery(next, scope, !query));
    const tab = params.get('tab');
    if (tab) text.set('tab', tab);
    window.history.pushState(null, '', text.size ? `${pathname}?${text}` : pathname);
  };
  return <View {...props} filters={filters} onChange={change} />;
}

/**
 * Titles with filters. The filters live in the address, so a filtered view can be
 * reloaded, shared and reached with the Back button. The HTML from the server
 * holds the unfiltered first page, which search engines can follow.
 */
export default function TitleBrowser(props: Props) {
  const start = readFilters(new URLSearchParams(), props.scope, props.query);
  return (
    <Suspense fallback={<View {...props} filters={start} onChange={() => {}} />}>
      <Interactive {...props} />
    </Suspense>
  );
}
