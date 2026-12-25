'use client';

import { useState } from 'react';
import { articles } from '@/lib/articles';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Calendar, ArrowRight } from 'lucide-react';

const PAGE_SIZE = 6;

export default function BlogIndex({ heroImage }: { heroImage: string | null }) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const currentItems = articles.slice(0, visible);

  return (
    <div className="min-h-screen bg-[#06080C] relative overflow-x-hidden">
      
      {/* Pattern Squares Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(to right, rgba(1, 250, 253, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(1, 250, 253, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }} />
      </div>

      {/* Hero Section */}
      <div className="relative w-full h-[50vh] min-h-[400px] overflow-hidden">
        <div className="absolute inset-0 z-0">
          {heroImage && (
            <Image
              src={heroImage}
              alt=""
              fill
              className="object-cover scale-105"
              priority
              sizes="100vw"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#06080C] via-[#06080C]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06080C] via-transparent to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#06080C]/40 via-transparent to-transparent" />
        </div>

        {/* Animated glow effect */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 bg-[#01FAFD]/15 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-40 h-40 sm:w-56 sm:h-56 md:w-72 md:h-72 bg-[#01D4D7]/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 w-full h-full flex flex-col justify-center px-6">
          <div className="max-w-7xl mx-auto w-full">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase text-white drop-shadow-xl">
              <span className="text-[#01FAFD]">FlixTor</span> Blog
            </h1>
            <p className="text-gray-400 font-mono tracking-widest uppercase text-sm max-w-2xl leading-relaxed mt-2">
              Deep dives, industry news, and thoughts on the cinematic universe.
            </p>
            
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <span className="bg-black/40 backdrop-blur-md text-gray-300 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-white/10">
                <Clock className="w-3.5 h-3.5 text-[#01FAFD]" />
                Articles
              </span>
              <span className="bg-black/40 backdrop-blur-md text-gray-300 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full border border-white/10">
                {articles.length} Posts
              </span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 animate-bounce">
          <span className="text-white/40 text-[8px] sm:text-[10px] uppercase tracking-[0.2em] font-mono">
            Scroll
          </span>
          <svg 
            className="w-4 h-4 sm:w-5 sm:h-5 text-white/40"
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </div>
      </div>

      {/* Blog Grid */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">All Articles</h2>
            <span className="text-sm text-gray-500 bg-[#0A0E14] px-3 py-1 rounded-full border border-white/5">
              {currentItems.length} of {articles.length}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {currentItems.map((article) => (
            <Link 
              key={article.id} 
              href={`/blog/${article.slug}`}
              className="group flex flex-col bg-[#0A0E14] border border-white/5 rounded-xl overflow-hidden hover:border-[#01FAFD]/50 transition-all duration-300 hover:shadow-xl hover:shadow-[#01FAFD]/5 hover:-translate-y-1"
            >
              <div className="relative aspect-video overflow-hidden">
                <Image
                  src={article.coverImage}
                  alt={article.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0E14] to-transparent opacity-80" />
                <div className="absolute top-4 left-4 flex gap-2">
                  {article.keywords.slice(0, 2).map(keyword => (
                    <span key={keyword} className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-4 text-xs font-mono text-gray-500 uppercase tracking-widest mb-4">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {article.date}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {article.readTime}</span>
                </div>
                
                <h2 className="text-xl font-bold text-white mb-3 tracking-tight group-hover:text-[#01FAFD] transition-colors line-clamp-2">
                  {article.title}
                </h2>
                
                <p className="text-sm text-gray-400 line-clamp-3 mb-6 leading-relaxed flex-1">
                  {article.excerpt}
                </p>

                <div className="flex items-center text-xs font-bold uppercase tracking-widest text-white mt-auto group-hover:text-[#01FAFD] transition-colors">
                  <span>Read Article</span>
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {visible < articles.length && (
          <div className="flex justify-center pt-8 mt-6 border-t border-white/5">
            <button
              onClick={() => setVisible(visible + PAGE_SIZE)}
              className="px-8 py-3 bg-[#01FAFD] hover:bg-[#3FF9FB] text-[#06080C] font-bold rounded-lg transition-all duration-200 text-sm shadow-lg shadow-[#01FAFD]/20"
            >
              Load More
            </button>
          </div>
        )}

      </div>
    </div>
  );
}