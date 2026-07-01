export default function LoadingSpinner({ label = "Crafting your brief…" }) {
  return (
    <span className="inline-flex items-center gap-3" role="status" aria-live="polite">
      <span className="relative flex h-5 w-5 shrink-0">
        {/* Outer ring */}
        <span className="absolute inset-0 rounded-full border-2 border-white/20" />
        {/* Spinning arc */}
        <svg
          className="h-5 w-5 animate-spin"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="10" cy="10" r="8"
            stroke="url(#spinner-grad)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="30 20"
          />
          <defs>
            <linearGradient id="spinner-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
      </span>

      <span className="flex items-center gap-1.5">
        <span className="font-mono text-xs uppercase tracking-widest text-slate-300">{label}</span>
        <span className="loading-dots ml-0.5">
          <span />
          <span />
          <span />
        </span>
      </span>
    </span>
  );
}
