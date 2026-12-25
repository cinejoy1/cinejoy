/** The real TMDB average and vote count. TMDB does not provide a breakdown by star. */
export function RatingSummary({ average, votes }: { average: number; votes: number }) {
  return (
    <div className="bg-[#0A0E14] rounded-xl md:rounded-2xl border border-white/5 p-4 md:p-6">
      <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
        <div className="w-1 h-6 md:h-8 bg-[#01FAFD] rounded-full" />
        <h3 className="text-base md:text-lg font-bold tracking-tight">TMDB Rating</h3>
      </div>
      {votes > 0 ? (
        <div className="flex items-end justify-between p-3 md:p-4 bg-white/5 rounded-xl">
          <div>
            <p className="text-xs md:text-sm text-gray-400 mb-1">Average</p>
            <p className="text-3xl md:text-5xl font-black text-white">
              {average.toFixed(1)}
              <span className="text-base text-gray-400 font-semibold"> / 10</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs md:text-sm text-gray-400 mb-1">Votes</p>
            <p className="text-xl md:text-2xl font-bold text-white">{votes.toLocaleString('en-US')}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-400">No votes yet.</p>
      )}
    </div>
  );
}
