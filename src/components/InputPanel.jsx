import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import MagneticButton from "./ui/MagneticButton";
import { cn } from "../utils";

const MAX_CHARS = Number(import.meta.env.VITE_MAX_INPUT_CHARS) || 20000;
const MIN_CHARS = 20;

const SUGGESTIONS = [
  "Summarize latest AI news",
  "Generate political brief",
  "Technology trends",
  "Sports news",
];

const INPUT_TYPES = [
  { id: "topic", label: "Topic", icon: "✍️" },
  { id: "article", label: "Full Article", icon: "📄" },
];

function calculateReadingTime(text) {
  const words = text.trim().split(/\s+/).length;
  const time = Math.ceil(words / 200); // 200 wpm
  return time > 0 ? `${time} min read` : "0 min read";
}

function calculateQuality(text) {
  if (text.length === 0) return 0;
  const words = text.trim().split(/\s+/).length;
  if (words < 5) return 20;
  if (words < 20) return 50;
  if (words < 100) return 80;
  return 100;
}

export default function InputPanel({
  inputType, onInputTypeChange,
  content, onContentChange,
  onGenerate, isLoading,
  skipVerification, onSkipVerificationChange,
}) {
  const textareaRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showPasteAnim, setShowPasteAnim] = useState(false);
  
  const quality = calculateQuality(content);
  const readingTime = calculateReadingTime(content);
  const trimmedLength = content.trim().length;
  const isValid = trimmedLength >= MIN_CHARS && content.length <= MAX_CHARS && !isLoading;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const text = e.dataTransfer.getData("text/plain");
    if (text) {
      triggerPasteAnim(text);
      return;
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === "text/plain") {
        const text = await file.text();
        triggerPasteAnim(text);
      }
    }
  };

  const triggerPasteAnim = (text) => {
    setShowPasteAnim(true);
    setTimeout(() => setShowPasteAnim(false), 500);
    onContentChange(text);
  };

  const handlePasteBtn = async () => {
    try {
      const text = await navigator.clipboard.readText();
      triggerPasteAnim(text);
      textareaRef.current?.focus();
    } catch {
      textareaRef.current?.focus();
    }
  };

  return (
    <motion.form 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      onSubmit={(e) => { e.preventDefault(); if (isValid) onGenerate(); }} 
      className="nc-card p-6 flex flex-col gap-6 relative"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Source Input</h2>
          <p className="mt-0.5 text-xs text-slate-500">Paste a topic or article, or drag a text file here</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1 rounded-xl bg-white/[0.02] border border-white/[0.04]">
        {INPUT_TYPES.map((type) => (
          <button
            key={type.id}
            type="button"
            onClick={() => onInputTypeChange(type.id)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all",
              inputType === type.id 
                ? "bg-violet-500/20 text-violet-300 shadow-sm border border-violet-500/30" 
                : "text-slate-500 hover:text-slate-300"
            )}
          >
            <span>{type.icon}</span>
            {type.label}
          </button>
        ))}
      </div>

      {/* Workspace Area */}
      <div 
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className="relative"
      >
        <motion.div
          animate={showPasteAnim ? { scale: [1, 1.02, 1], borderColor: ["#7c3aed", "#6366f1", "rgba(255,255,255,0.08)"] } : {}}
          transition={{ duration: 0.4 }}
          className={cn(
            "relative rounded-2xl border transition-all duration-300 bg-black/20 overflow-hidden",
            isDragging ? "border-violet-500 bg-violet-500/10 border-dashed" : "border-white/[0.08]"
          )}
        >
          {isDragging && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-sm">
              <span className="text-violet-300 font-medium flex items-center gap-2">
                <svg className="w-5 h-5 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                Drop text here
              </span>
            </div>
          )}

          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder={inputType === "topic" ? "Enter your headline or topic..." : "Paste full article text..."}
            rows={inputType === "topic" ? 6 : 12}
            className="w-full bg-transparent pt-5 pl-5 pr-16 pb-12 text-sm leading-relaxed text-slate-200 placeholder:text-slate-600 resize-none outline-none z-10 relative"
          />

          {/* Quick Actions overlay */}
          <div className="absolute top-4 right-6 flex gap-2 z-20">
            {content.length > 0 && (
              <button type="button" onClick={() => onContentChange("")} className="text-xs font-mono text-slate-500 hover:text-red-400 bg-black/60 px-2 py-1 rounded backdrop-blur border border-white/[0.05]">Clear</button>
            )}
            <button type="button" onClick={handlePasteBtn} className="text-xs font-mono text-slate-500 hover:text-violet-400 bg-black/60 px-2 py-1 rounded backdrop-blur border border-white/[0.05]">Paste</button>
          </div>

          {/* Metrics bar at bottom of textarea */}
          <div className="absolute bottom-0 left-0 right-0 bg-white/[0.02] border-t border-white/[0.04] p-2 flex justify-between items-center text-[10px] font-mono text-slate-500">
            <div className="flex items-center gap-3">
              <span>{readingTime}</span>
              <span className="flex items-center gap-1">
                Quality: 
                <div className="w-16 h-1.5 bg-black/50 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all" style={{ width: `${quality}%` }} />
                </div>
              </span>
            </div>
            <span className={content.length > MAX_CHARS ? "text-red-400" : ""}>
              {content.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Floating Suggestions */}
      <AnimatePresence>
        {content.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2 overflow-hidden"
          >
            {SUGGESTIONS.map((sug, i) => (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                key={sug}
                type="button"
                onClick={() => { onContentChange(sug); onInputTypeChange("topic"); }}
                className="text-xs px-3 py-1.5 rounded-full border border-white/[0.06] bg-white/[0.02] text-slate-400 hover:text-white hover:border-violet-500/30 hover:bg-violet-500/10 transition-colors"
              >
                {sug}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip verification toggle */}
      <label className="flex items-center justify-between cursor-pointer group mt-2">
        <div>
          <p className="text-sm font-medium text-slate-300">Fast Mode</p>
          <p className="text-xs text-slate-500">Skip fact-check for faster generation</p>
        </div>
        <div className={cn("w-11 h-6 rounded-full transition-colors relative", skipVerification ? "bg-violet-500" : "bg-white/10")}>
          <div className={cn("absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform", skipVerification && "translate-x-5")} />
        </div>
      </label>

      {/* Generate Button using MagneticButton */}
      <MagneticButton
        disabled={!isValid}
        onClick={() => { if (isValid) onGenerate(); }}
        className="w-full mt-2 group"
      >
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 p-[1px]">
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className={cn("relative flex items-center justify-center gap-2 rounded-[11px] py-4 font-semibold text-white transition-all", !isValid ? "bg-black/50" : "bg-transparent")}>
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="w-5 h-5 animate-spin text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8h8a8 8 0 11-16 0z"></path></svg>
                Processing...
              </span>
            ) : (
              "Generate Intelligence"
            )}
          </div>
        </div>
      </MagneticButton>
    </motion.form>
  );
}
