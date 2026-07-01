export default function HistoryPanel({ history, onSelect, onClear }) {
  return (
    <div className="nc-card p-6 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 border border-violet-500/20">
            <svg className="h-3.5 w-3.5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-white">History</h2>
            <p className="text-[10px] text-slate-600 font-mono">{history.length} brief{history.length !== 1 ? "s" : ""} filed</p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-[11px] font-mono uppercase tracking-wider text-slate-600 hover:text-red-400 transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <div className="h-10 w-10 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
            <svg className="h-5 w-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-xs text-slate-600">No briefs filed yet. Generate one to get started.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1">
          {history.map((item, index) => (
            <li key={item.id || index} className="animate-fade-in">
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="group w-full rounded-xl border border-white/[0.06] bg-white/[0.02]
                  px-4 py-3 text-left hover:border-violet-500/30 hover:bg-violet-500/[0.07]
                  transition-all duration-200"
              >
                <p className="truncate text-sm font-medium text-slate-200 group-hover:text-white transition-colors">
                  {item.headline}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-500">
                    {item.category}
                  </span>
                  <span className="text-[10px] font-mono text-slate-700">
                    {new Date(item.generated_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
