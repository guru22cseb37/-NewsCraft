import { useState, useCallback } from "react";

/**
 * CopyButton — copies text to clipboard with a micro-animation checkmark.
 */
export default function CopyButton({ text, label = "Copy", className = "" }) {
  const [state, setState] = useState("idle"); // "idle" | "copied" | "error"

  const handleCopy = useCallback(async () => {
    if (state !== "idle") return;
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
      setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 2000);
    }
  }, [text, state]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={state === "copied" ? "Copied!" : `Copy ${label}`}
      className={`nc-btn-ghost ${className}`}
    >
      {state === "copied" ? (
        <>
          <span className="animate-check-pop inline-flex">
            <svg className="h-3 w-3 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </span>
          <span className="text-emerald-400">Copied!</span>
        </>
      ) : state === "error" ? (
        <>
          <svg className="h-3 w-3 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
          <span className="text-red-400">Failed</span>
        </>
      ) : (
        <>
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          {label}
        </>
      )}
    </button>
  );
}
