'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Film, LayoutGrid, Search, Tv, X } from 'lucide-react';
import TitleExplorer from '@/components/TitleExplorer';

const TABS = [
  { id: 'all', name: 'All', Icon: LayoutGrid, heading: 'Popular Movies & TV Shows' },
  { id: 'movie', name: 'Movies', Icon: Film, heading: 'Popular Movies' },
  { id: 'tv', name: 'TV Shows', Icon: Tv, heading: 'Popular TV Shows' },
] as const;

export default function SearchView({ query }: { query: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('all');
  const [input, setInput] = useState(query);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const text = input.trim();
    if (text !== query) router.push(text ? `/search/${encodeURIComponent(text)}` : '/search');
  };

  return (
    <main className="min-h-screen bg-[#06080C] text-white pt-24 md:pt-28 pb-16 px-6 md:px-16 lg:px-24 selection:bg-[#01FAFD] selection:text-[#06080C]">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-gray-400 hover:text-[#01FAFD] transition-colors mb-6">
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>

          <div className="flex flex-wrap gap-3 mb-6">
            {TABS.map(({ id, name, Icon }) => (
              <button
                key={id}
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition-all ${
                  tab === id ? 'bg-[#01FAFD] text-[#06080C] shadow-lg shadow-[#01FAFD]/25' : 'bg-[#10151D] text-gray-300 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {name}
              </button>
            ))}
          </div>

          <form onSubmit={submit} role="search" className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500 pointer-events-none" />
            <input
              type="text"
              aria-label="Search for movies, TV shows or people"
              placeholder="Search for movies, TV shows or people..."
              maxLength={100}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              className="w-full pl-12 pr-36 py-4 bg-[#0A0E14] border border-white/10 rounded-xl text-white text-lg focus:outline-none focus:border-[#01FAFD] transition-colors"
            />
            <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-2">
              {input && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setInput('');
                    if (query) router.push('/search');
                  }}
                  className="p-2 text-gray-400 hover:text-[#01FAFD] transition"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#01FAFD] text-[#06080C] font-bold text-sm transition-all hover:bg-[#3FF9FB]">
                Search
              </button>
            </div>
          </form>
        </div>

        {/* The key gives every tab its own filters. */}
        <TitleExplorer
          key={`${tab}-${query}`}
          type={tab}
          query={query}
          heading={
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 break-words">
              {query ? `Search Results for "${query}"` : TABS.find(({ id }) => id === tab)?.heading}
            </h1>
          }
        />
      </div>
    </main>
  );
}
