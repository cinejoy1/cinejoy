"use client";

import { useEffect, useMemo, useState } from "react";
import { Heart, BookmarkPlus, Share2, Check } from "lucide-react";
import { addRecent, isSaved, setSaved, toSavedTitle } from "@/lib/saved-titles";
import type { MediaType, Movie, TVShow } from "@/lib/tmdb-types";

const STORAGE_FAILED = "Your browser did not allow saving this. Private mode or full storage can cause it.";

export function ActionButtons({ item, type }: { item: Movie | TVShow; type: MediaType }) {
  const title = useMemo(() => toSavedTitle(item, type), [item, type]);
  const [isCopied, setIsCopied] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isWatchlisted, setIsWatchlisted] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!title) return;
    setIsFavorite(isSaved("favorites", title));
    setIsWatchlisted(isSaved("watchlist", title));
    addRecent(title);
  }, [title]);

  const toggleFavorite = () => {
    if (!title) return;
    const saved = setSaved("favorites", title, !isFavorite);
    if (saved) setIsFavorite(!isFavorite);
    setNotice(saved ? "" : STORAGE_FAILED);
  };

  const toggleWatchlist = () => {
    if (!title) return;
    const saved = setSaved("watchlist", title, !isWatchlisted);
    if (saved) setIsWatchlisted(!isWatchlisted);
    setNotice(saved ? "" : STORAGE_FAILED);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice("");
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      setNotice("The link could not be copied. Please copy it from the address bar.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        onClick={toggleWatchlist}
        aria-pressed={isWatchlisted}
        className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm transition-all shadow-xl
          ${
            isWatchlisted
              ? "bg-white text-black border border-white/20"
              : "bg-[#10151D] text-white hover:bg-[#161C26] hover:text-[#01FAFD] border border-white/10 hover:border-[#01FAFD]/50"
          }`}
      >
        <BookmarkPlus className="w-5 h-5" />
        {isWatchlisted ? "In Watchlist" : "Add to Watchlist"}
      </button>

      <button
        onClick={toggleFavorite}
        className={`w-12 h-12 rounded-full flex items-center justify-center bg-[#10151D] border transition-all ${
          isFavorite
            ? "border-[#01FAFD]/60 text-[#01FAFD] shadow-[0_0_20px_rgba(1,250,253,0.3)]"
            : "border-white/10 text-white hover:bg-[#01FAFD]/10 hover:border-[#01FAFD]/50 hover:shadow-[0_0_20px_rgba(1,250,253,0.3)]"
        }`}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
      >
        <Heart
          className="w-5 h-5"
          fill={isFavorite ? "currentColor" : "none"}
        />
      </button>

      <button
        onClick={copyLink}
        className="w-12 h-12 rounded-full flex items-center justify-center bg-[#10151D] border border-white/10 text-gray-400 hover:text-[#01FAFD] hover:border-[#01FAFD]/50 transition-all"
        aria-label={isCopied ? "Link copied" : "Copy Link"}
      >
        {isCopied ? (
          <Check className="w-5 h-5 text-green-500" />
        ) : (
          <Share2 className="w-5 h-5" />
        )}
      </button>

      {notice && (
        <p role="status" className="basis-full text-sm text-gray-300">
          {notice}
        </p>
      )}
    </div>
  );
}
