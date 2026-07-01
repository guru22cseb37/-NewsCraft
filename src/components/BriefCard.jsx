export const CATEGORY_CONFIG = {
  Politics:      { color: "text-purple-400",  bg: "bg-purple-500/10",  border: "border-purple-500/20", icon: "🏛️" },
  Business:      { color: "text-cyan-400",    bg: "bg-cyan-500/10",    border: "border-cyan-500/20",   icon: "💼" },
  Technology:    { color: "text-blue-400",    bg: "bg-blue-500/10",    border: "border-blue-500/20",   icon: "⚡" },
  Health:        { color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20",icon: "🏥" },
  Science:       { color: "text-teal-400",    bg: "bg-teal-500/10",    border: "border-teal-500/20",   icon: "🔬" },
  Sports:        { color: "text-orange-400",  bg: "bg-orange-500/10",  border: "border-orange-500/20", icon: "🏆" },
  Entertainment: { color: "text-pink-400",    bg: "bg-pink-500/10",    border: "border-pink-500/20",   icon: "🎬" },
  World:         { color: "text-red-400",     bg: "bg-red-500/10",     border: "border-red-500/20",    icon: "🌍" },
  Environment:   { color: "text-green-400",   bg: "bg-green-500/10",   border: "border-green-500/20",  icon: "🌿" },
  Other:         { color: "text-slate-400",   bg: "bg-slate-500/10",   border: "border-slate-500/20",  icon: "📰" },
};

export function relativeTime(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

export function ConfidenceDot({ score }) {
  const pct = Math.round(score * 100);
  const color = score < 0.5 ? "bg-red-400" : score < 0.75 ? "bg-amber-400" : "bg-emerald-400";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
      <span className="font-mono text-[11px] text-slate-500">{pct}%</span>
    </span>
  );
}

export function BriefCard({ item, onSelect, index }) {
  const cat = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.Other;

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="group nc-card p-5 text-left flex flex-col gap-3
        hover:border-violet-500/25 hover:shadow-glow-sm
        transition-all duration-250 animate-fade-in-up"
      style={{ animationDelay: `${index * 40}ms` }}
      aria-label={`Load brief: ${item.headline}`}
    >
      {/* Top row */}
      <div className="flex items-center justify-between gap-2">
        <span className={`nc-tag text-[11px] ${cat.bg} ${cat.border} ${cat.color} gap-1`}>
          <span>{cat.icon}</span>
          {item.category}
        </span>
        <ConfidenceDot score={item.confidence_score} />
      </div>

      {/* Headline */}
      <h3 className="font-display text-[15px] font-bold text-slate-200 leading-snug
        group-hover:text-white transition-colors line-clamp-2">
        {item.headline}
      </h3>

      {/* Summary */}
      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
        {item.summary}
      </p>

      {/* Keywords */}
      <div className="flex flex-wrap gap-1.5">
        {item.keywords.slice(0, 4).map(kw => (
          <span key={kw} className="rounded-full border border-violet-500/15
            bg-violet-500/[0.06] px-2 py-0.5 text-[10px] font-mono text-violet-400/70">
            {kw}
          </span>
        ))}
        {item.keywords.length > 4 && (
          <span className="text-[10px] font-mono text-slate-500">
            +{item.keywords.length - 4}
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {relativeTime(item.generated_at)}
        </div>
        <span className="text-[10px] font-mono text-violet-500 opacity-0 group-hover:opacity-100 transition-opacity">
          Load brief →
        </span>
      </div>
    </button>
  );
}
