/**
 * SkeletonLoader — shown in the result panel while the AI is generating.
 * Mirrors the exact shape of ResultCard to prevent layout shift.
 */
export default function SkeletonLoader() {
  return (
    <div className="nc-card p-6 flex flex-col gap-6 animate-fade-in" aria-label="Generating brief…" aria-busy="true">

      {/* Top bar skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="skeleton h-2 w-2 rounded-full" />
          <div className="skeleton h-3 w-24 rounded" />
        </div>
        <div className="flex gap-2">
          <div className="skeleton h-6 w-16 rounded-lg" />
          <div className="skeleton h-6 w-12 rounded-lg" />
        </div>
      </div>

      {/* Thinking banner */}
      <div className="flex items-center gap-3 rounded-2xl border border-violet-500/15 bg-violet-500/[0.05] px-5 py-4">
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
          <span className="absolute inset-0 rounded-full border border-violet-500/30 animate-ping" />
          <span className="h-3 w-3 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 animate-glow-pulse" />
        </div>
        <div className="flex-1">
          <div className="skeleton h-3 w-40 rounded mb-2" />
          <div className="flex gap-1">
            <div className="loading-dots text-violet-400">
              <span /><span /><span />
            </div>
            <span className="text-xs text-violet-400/60 ml-2 font-mono">Processing with AI</span>
          </div>
        </div>
      </div>

      {/* Headline skeleton */}
      <div className="space-y-3">
        <div className="skeleton h-2.5 w-16 rounded" />
        <div className="skeleton h-7 w-full rounded-lg" />
        <div className="skeleton h-7 w-4/5 rounded-lg" />
      </div>

      <div className="nc-divider" />

      {/* Summary skeleton */}
      <div className="space-y-3">
        <div className="skeleton h-2.5 w-14 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-3/4 rounded" />
      </div>

      {/* Keywords skeleton */}
      <div className="space-y-3">
        <div className="skeleton h-2.5 w-16 rounded" />
        <div className="flex flex-wrap gap-2">
          {[80, 64, 96, 72, 88, 60].map((w, i) => (
            <div key={i} className="skeleton h-7 rounded-full" style={{ width: `${w}px` }} />
          ))}
        </div>
      </div>

      <div className="nc-divider" />

      {/* SEO skeleton */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="skeleton h-2.5 w-16 rounded" />
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-1.5 w-full rounded-full" />
        </div>
        <div className="space-y-2">
          <div className="skeleton h-2.5 w-24 rounded" />
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-1.5 w-full rounded-full" />
        </div>
      </div>

      <div className="nc-divider" />

      {/* Confidence skeleton */}
      <div className="space-y-2">
        <div className="flex justify-between">
          <div className="skeleton h-2.5 w-28 rounded" />
          <div className="skeleton h-2.5 w-16 rounded" />
        </div>
        <div className="skeleton h-1.5 w-full rounded-full" />
      </div>
    </div>
  );
}
