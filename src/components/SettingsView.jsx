import { useState, useEffect } from "react";
import { checkHealth } from "../api/newscraftApi";

/**
 * SettingsView — Configuration panel with:
 *  - API Health live ping
 *  - Generation preferences (skip verification)
 *  - Model / Provider info
 *  - Data management (clear history)
 */

function SettingSection({ title, description, children }) {
  return (
    <div className="nc-card p-6 flex flex-col gap-5">
      <div className="border-b border-white/[0.05] pb-4">
        <h3 className="font-display text-base font-bold text-white">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-slate-400">{description}</p>}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}

function SettingRow({ label, description, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-300">{label}</p>
        {description && <p className="text-xs text-slate-400 mt-0.5 leading-snug">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange, id }) {
  return (
    <label htmlFor={id} className="flex items-center cursor-pointer select-none">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="sr-only"
      />
      <div className={`relative h-6 w-11 rounded-full border transition-all duration-250 ${
        checked ? "bg-violet-600 border-violet-500" : "bg-white/[0.06] border-white/10"
      }`}>
        <div className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-sm
          transition-all duration-250 ${checked ? "left-[21px]" : "left-[3px]"}`} />
      </div>
    </label>
  );
}

function InfoBadge({ value, muted = false }) {
  return (
    <span className={`rounded-lg border border-white/[0.06] bg-white/[0.02]
      px-3 py-1.5 text-xs font-mono ${muted ? "text-slate-400" : "text-slate-300"}`}>
      {value}
    </span>
  );
}

function ApiHealthCard() {
  const [status, setStatus] = useState("checking"); // "checking" | "online" | "offline"
  const [latency, setLatency] = useState(null);
  const [lastChecked, setLastChecked] = useState(null);

  const ping = async () => {
    setStatus("checking");
    const t0 = Date.now();
    try {
      await checkHealth();
      setLatency(Date.now() - t0);
      setStatus("online");
    } catch {
      setStatus("offline");
      setLatency(null);
    }
    setLastChecked(new Date());
  };

  useEffect(() => { ping(); }, []);

  const statusConfig = {
    checking: { color: "text-slate-400", dot: "bg-slate-400", label: "Checking…" },
    online:   { color: "text-emerald-400", dot: "bg-emerald-400", label: "Online" },
    offline:  { color: "text-red-400", dot: "bg-red-400", label: "Offline" },
  }[status];

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06]
      bg-white/[0.02] px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.03] border border-white/[0.06]">
          <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728m-9.9-2.829a5 5 0 010-7.07m7.072 0a5 5 0 010 7.07M13 12a1 1 0 11-2 0 1 1 0 012 0z"
            />
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-300">FastAPI Backend</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`flex items-center gap-1.5 text-xs font-mono ${statusConfig.color}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot} ${status === "online" ? "animate-pulse" : ""}`} />
              {statusConfig.label}
            </span>
            {latency && <span className="text-[10px] font-mono text-slate-400">{latency}ms</span>}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {lastChecked && (
          <span className="hidden sm:block text-[10px] font-mono text-slate-400">
            {lastChecked.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
        )}
        <button
          type="button"
          onClick={ping}
          disabled={status === "checking"}
          className="flex items-center gap-1.5 rounded-lg border border-white/[0.07]
            bg-white/[0.02] px-3 py-1.5 text-xs font-mono text-slate-400
            hover:text-white hover:border-white/15 transition-all duration-200
            disabled:opacity-50"
        >
          <svg className={`h-3 w-3 ${status === "checking" ? "animate-spin" : ""}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Ping
        </button>
        <a
          href="http://localhost:8000/docs"
          target="_blank"
          rel="noreferrer"
          className="nc-btn-ghost text-[11px]"
        >
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          Docs
        </a>
      </div>
    </div>
  );
}

export default function SettingsView({
  skipVerification,
  onSkipVerificationChange,
  historyCount,
  onClearHistory,
}) {
  const [cleared, setCleared] = useState(false);

  const handleClear = () => {
    onClearHistory();
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  };

  return (
    <div className="flex-1 px-4 sm:px-6 py-6 animate-fade-in">
      <div className="max-w-2xl mx-auto flex flex-col gap-5">

        {/* Page header */}
        <div className="mb-4">
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">Settings</h2>
          <p className="mt-1 text-sm text-slate-400">Configure your NewsCraft experience.</p>
        </div>

        {/* API Status */}
        <SettingSection
          title="API Status"
          description="Live connection status to the NewsCraft backend."
        >
          <ApiHealthCard />
        </SettingSection>

        {/* Provider Configuration */}
        <SettingSection
          title="AI Providers"
          description="Model configuration loaded from the backend .env file."
        >
          <SettingRow
            label="Primary Provider"
            description="Used for all generation requests"
          >
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <InfoBadge value="Groq" />
            </div>
          </SettingRow>

          <SettingRow
            label="Primary Model"
            description="Fast inference, optimised for structured JSON output"
          >
            <InfoBadge value="llama-3.1-8b-instant" />
          </SettingRow>

          <SettingRow
            label="Fallback Provider"
            description="Automatically used when Groq is rate-limited or unavailable"
          >
            <InfoBadge value="OpenRouter" muted />
          </SettingRow>

          <SettingRow
            label="Fallback Model"
            description="Free tier — slightly higher latency"
          >
            <InfoBadge value="llama-3.1-8b-instruct:free" muted />
          </SettingRow>
        </SettingSection>

        {/* Generation Preferences */}
        <SettingSection
          title="Generation Preferences"
          description="Tune how briefs are generated."
        >
          <SettingRow
            label="Skip fact-verification"
            description="Disables the second-pass AI verification call. Faster but less thorough."
          >
            <Toggle
              id="skip-verification"
              checked={skipVerification}
              onChange={onSkipVerificationChange}
            />
          </SettingRow>

          <SettingRow
            label="Rate limit"
            description="Applied per client per minute by the backend"
          >
            <InfoBadge value="10 / minute" muted />
          </SettingRow>

          <SettingRow
            label="Max input length"
            description="Maximum characters accepted in the source content field"
          >
            <InfoBadge value="20,000 chars" muted />
          </SettingRow>
        </SettingSection>

        {/* Data Management */}
        <SettingSection
          title="Data & Storage"
          description="History is stored locally in your browser's localStorage."
        >
          <SettingRow
            label="Generated briefs in history"
            description="Stored in localStorage — cleared on browser data reset"
          >
            <InfoBadge value={`${historyCount} item${historyCount !== 1 ? "s" : ""}`} muted />
          </SettingRow>

          <div className="pt-2 border-t border-white/[0.04]">
            <button
              type="button"
              onClick={handleClear}
              disabled={historyCount === 0 || cleared}
              className={`
                flex items-center gap-2 rounded-xl border px-4 py-2.5
                text-sm font-medium transition-all duration-200
                disabled:opacity-40 disabled:cursor-not-allowed
                ${cleared
                  ? "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-400"
                  : "border-red-500/20 bg-red-500/[0.06] text-red-400 hover:bg-red-500/10 hover:border-red-500/30"
                }
              `}
            >
              {cleared ? (
                <>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  History cleared
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                  Clear all history
                </>
              )}
            </button>
          </div>
        </SettingSection>

        {/* About */}
        <SettingSection title="About">
          <SettingRow label="Application" description="AI-powered news brief generation pipeline">
            <InfoBadge value="NewsCraft v1.0" muted />
          </SettingRow>
          <SettingRow label="Frontend" description="React 18 + Vite + Tailwind CSS">
            <InfoBadge value="React 18" muted />
          </SettingRow>
          <SettingRow label="Backend" description="FastAPI with async Python">
            <InfoBadge value="FastAPI" muted />
          </SettingRow>
        </SettingSection>
      </div>
    </div>
  );
}
