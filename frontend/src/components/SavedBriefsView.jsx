import { BriefCard } from "./BriefCard";

function EmptySaved() {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-6 text-center animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 rounded-2xl bg-indigo-500/10 blur-2xl" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl
          border border-indigo-500/15 bg-indigo-500/[0.07]">
          <svg className="h-9 w-9 text-indigo-400/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
          </svg>
        </div>
      </div>
      <div>
        <p className="font-display text-xl font-bold text-slate-300">No saved briefs</p>
        <p className="mt-2 text-sm text-slate-400 max-w-sm leading-relaxed">
          You haven't saved any briefs yet. Save them from the Dashboard to access them here later.
        </p>
      </div>
    </div>
  );
}

export default function SavedBriefsView({ savedBriefs, onSelect, onClear }) {
  return (
    <div className="flex-1 px-4 sm:px-6 py-6 animate-fade-in">
      <div className="max-w-[1300px] mx-auto">

        {/* Page header */}
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-white tracking-tight">Saved Briefs</h2>
            <p className="mt-1 text-sm text-slate-400">
              {savedBriefs.length > 0
                ? `${savedBriefs.length} brief${savedBriefs.length !== 1 ? "s" : ""} saved`
                : "No briefs saved yet"}
            </p>
          </div>
          {savedBriefs.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06]
                px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10
                hover:border-red-500/30 transition-all duration-200"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear all
            </button>
          )}
        </div>

        {savedBriefs.length === 0 ? (
          <EmptySaved />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {savedBriefs.map((item, i) => (
              <BriefCard key={item.id || i} item={item} onSelect={onSelect} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
