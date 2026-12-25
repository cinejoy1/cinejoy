import Link from 'next/link';
import { Cookie, EyeOff, ShieldCheck, ToggleLeft, HardDrive, Radio } from 'lucide-react';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: 'Cookie Policy',
  description: 'Which cookies and browser storage FlixTor and its analytics, advertising and video services use, and how to control them.',
  path: '/cookies',
  index: false,
});

export default function CookiesPage() {
  const sprocketHoles = Array.from({ length: 40 });

  return (
    <div className="min-h-screen bg-[#06080C] pt-32 pb-24 px-4 relative overflow-hidden selection:bg-[#01FAFD] selection:text-[#06080C]">
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scrollDown {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
        @keyframes scrollUp {
          0% { transform: translateY(-50%); }
          100% { transform: translateY(0); }
        }
        .animate-film-down {
          animation: scrollDown 18s linear infinite;
        }
        .animate-film-up {
          animation: scrollUp 18s linear infinite;
        }
      `}} />

      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-[radial-gradient(circle_at_50%_0%,rgba(1,250,253,0.10),rgba(1,250,253,0.01)_45%,transparent_70%)] pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-80 h-80 bg-[#01FAFD]/5 rounded-full filter blur-[110px] pointer-events-none" />

      <div className="max-w-2xl mx-auto relative border-x border-white/5 bg-[#0A0E14]/80 backdrop-blur-md shadow-[0_0_50px_rgba(0,0,0,0.8)] rounded-xl">
        
        {/* LEFT FILM TRACK */}
        <div className="hidden sm:block absolute -left-[30px] top-4 bottom-4 w-3 overflow-hidden pointer-events-none opacity-40 [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]">
          <div className="flex flex-col gap-5 py-2 animate-film-down h-[200%]">
            {sprocketHoles.map((_, i) => (
              <div key={`left-1-${i}`} className="w-2.5 h-4 border border-white/10 rounded-[3px] bg-[#10151D] shrink-0 relative">
                <div className="absolute inset-0.5 bg-black/40 rounded-[1px]" />
              </div>
            ))}
            {sprocketHoles.map((_, i) => (
              <div key={`left-2-${i}`} className="w-2.5 h-4 border border-white/10 rounded-[3px] bg-[#10151D] shrink-0 relative">
                <div className="absolute inset-0.5 bg-black/40 rounded-[1px]" />
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT FILM TRACK */}
        <div className="hidden sm:block absolute -right-[30px] top-4 bottom-4 w-3 overflow-hidden pointer-events-none opacity-40 [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]">
          <div className="flex flex-col gap-5 py-2 animate-film-up h-[200%]">
            {sprocketHoles.map((_, i) => (
              <div key={`right-1-${i}`} className="w-2.5 h-4 border border-white/10 rounded-[3px] bg-[#10151D] shrink-0 relative">
                <div className="absolute inset-0.5 bg-black/40 rounded-[1px]" />
              </div>
            ))}
            {sprocketHoles.map((_, i) => (
              <div key={`right-2-${i}`} className="w-2.5 h-4 border border-white/10 rounded-[3px] bg-[#10151D] shrink-0 relative">
                <div className="absolute inset-0.5 bg-black/40 rounded-[1px]" />
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 sm:px-12 py-16 relative z-10 space-y-24">
          
          <div className="relative border-b border-white/5 pb-12">
            <div className="absolute -top-8 left-0 text-[10px] font-mono text-gray-600 tracking-[0.2em] font-bold">DOC // COOKIES_01</div>
            
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#01FAFD]/20 bg-[#01FAFD]/10 backdrop-blur-md mb-8 shadow-[0_0_15px_rgba(1,250,253,0.1)]">
              <Cookie className="w-3.5 h-3.5 text-[#01FAFD]" />
              <span className="text-[10px] font-mono text-[#01FAFD] uppercase tracking-widest font-bold">Storage Blueprint</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight uppercase mb-6 text-white leading-none">
              COOKIES AND <br />
              <span className="bg-clip-text bg-gradient-to-r from-white via-[#01FAFD] to-[#01FAFD] drop-shadow-[0_2px_10px_rgba(1,250,253,0.2)] text-transparent">
                LOCAL STORAGE.
              </span>
            </h1>
            
            <p className="text-gray-400 font-mono text-xs tracking-wider uppercase">
                    Last updated: December 25, 2026
                  </p>
          </div>

          <div className="space-y-6 text-gray-300 font-normal text-sm sm:text-base leading-relaxed tracking-wide">
            <p>
                    <span className="text-white font-medium">FlixTor</span> saves your lists in your browser&apos;s local storage and does not set cookies of its own.
                  </p>
            <p>
                    Outside services on our pages can set cookies. This page explains what is used and how you can control it.
                  </p>
          </div>

          <div className="space-y-16">
            
            {/* CLAUSE 1 */}
            <div className="relative group">
              <div className="flex gap-4 items-start">
                <div className="p-2 rounded-lg bg-[#10151D] border border-white/5 text-[#01FAFD] shrink-0">
                  <HardDrive className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold uppercase text-white tracking-wide mb-3 group-hover:text-[#01FAFD] transition-colors">
                    01. Saved by FlixTor
                  </h2>
                  <p className="text-gray-400 text-sm leading-relaxed mb-3">
                    These entries are saved in your browser only:
                  </p>
                  <ul className="text-xs text-gray-500 space-y-1.5 list-disc pl-4 font-mono">
                    <li>
                    <strong className="text-white font-semibold">Your lists:</strong> watchlist, favorites and viewing history.
                  </li>
                    <li>
                    <strong className="text-white font-semibold">Movie Match:</strong> the movies you skipped. Their numbers are sent with each request, so that they are not suggested again.
                  </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* CLAUSE 2 */}
            <div className="relative group">
              <div className="flex gap-4 items-start">
                <div className="p-2 rounded-lg bg-[#10151D] border border-white/5 text-[#01FAFD] shrink-0">
                  <EyeOff className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold uppercase text-white tracking-wide mb-3 group-hover:text-[#01FAFD] transition-colors">
                    02. Used by Outside Services
                  </h2>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Google Analytics and Google Tag Manager use cookies to measure visits. The Adsterra advertising network and its partners can use cookies or similar storage to show and measure ads, which can include tracking across websites. YouTube can store data in your browser when a trailer loads or plays.
                  </p>
                </div>
              </div>
            </div>

            {/* CLAUSE 3 */}
            <div className="relative group">
              <div className="flex gap-4 items-start">
                <div className="p-2 rounded-lg bg-[#10151D] border border-white/5 text-[#01FAFD] shrink-0">
                  <ToggleLeft className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-lg font-bold uppercase text-white tracking-wide mb-3 group-hover:text-[#01FAFD] transition-colors">
                    03. Your Choices
                  </h2>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    You can block or delete cookies and site data in your browser settings. FlixTor works without the cookies of outside services.
                  </p>
                  <p className="text-gray-500 text-xs italic border-l border-white/10 pl-3 mt-3">
                    Deleting the data for this site also deletes your watchlist, favorites and history. They cannot be restored.
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* REASSURANCE */}
          <div className="p-6 rounded-xl bg-gradient-to-br from-[#0A0E14] to-[#06080C] border border-white/5 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#01FAFD]/40 to-transparent" />
            <ShieldCheck className="w-5 h-5 text-[#01FAFD] mx-auto mb-3" />
            <p className="text-xs text-gray-400 leading-relaxed max-w-md mx-auto">
                    The privacy policies of Google, YouTube and Adsterra describe how they use this information. See also our <Link href="/privacy" className="text-[#01FAFD] hover:underline">Privacy Policy</Link>.
                  </p>
          </div>

          {/* OUTRO */}
          <div className="text-center relative pt-4">
            <div className="absolute -top-6 left-0 text-[10px] font-mono text-gray-800 tracking-widest font-bold">EOF // COOKIE_END</div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.25em] text-[#01FAFD] font-black mb-3">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span>[ CELLULOID STEADY ]</span>
            </div>
            <p className="text-2xl font-black text-white uppercase tracking-tighter drop-shadow-[0_4px_12px_rgba(255,255,255,0.05)]">
              YOUR BROWSER, YOUR CHOICE.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}