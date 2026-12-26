import type { WatchOffer } from '@/lib/watch';

const KINDS = { stream: 'Stream', rent: 'Rent', buy: 'Buy' };

/** Shows verified services only. Without offers nothing is shown, so the page never suggests availability it does not know. */
export default function WhereToWatch({ title, offers }: { title: string; offers: WatchOffer[] }) {
  if (!offers.length) return null;
  return (
    <section aria-labelledby="where-to-watch" className="rounded-box border border-line bg-card p-5">
      <h2 id="where-to-watch" className="display text-lg">Where to watch {title}</h2>
      <ul className="mt-4 space-y-2">
        {offers.map(({ service, kind, url }) => (
          <li key={`${service}-${kind}`}>
            <a href={url} target="_blank" rel="noopener noreferrer" className="flex justify-between gap-4 rounded-ctl border border-line px-4 py-3 font-semibold hover:border-lime hover:text-lime">
              {service}<span className="font-normal text-soft">{KINDS[kind]}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
