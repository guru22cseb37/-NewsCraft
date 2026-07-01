import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CopyButton from "./CopyButton";
import { cn } from "../utils";
import { generatePDFBlobUrl } from "../utils/pdfExport";

const TABS = [
  { id: "overview", label: "Overview", icon: "📰" },
  { id: "seo", label: "SEO", icon: "🔍" },
  { id: "fact-check", label: "Fact Check", icon: "🛡️" },
  { id: "insights", label: "Insights", icon: "🧠" },
  { id: "analytics", label: "Analytics", icon: "📊" },
];

function DerivedStats({ brief }) {
  const words = brief.summary.split(/\s+/).length;
  const readTime = Math.ceil(words / 200);
  const sentiment = brief.confidence_score > 0.8 ? "Positive" : "Neutral";
  const tone = brief.readability_score.grade_level > 10 ? "Professional" : "Conversational";
  
  return { words, readTime, sentiment, tone };
}

export default function ResultCard({ brief, isSaved, onSave, onUnsave }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [pdfDataUri, setPdfDataUri] = useState(null);
  
  if (!brief) return null;

  const stats = DerivedStats({ brief });
  const cat = brief.category || "Other";

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Generated Headline</span>
                <CopyButton text={brief.headline} label="Copy" className="text-[10px]" />
              </div>
              <h2 className="font-display text-2xl font-bold text-white leading-tight">{brief.headline}</h2>
            </div>
            
            <div className="h-px bg-white/[0.04]" />
            
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Executive Summary</span>
                <CopyButton text={brief.summary} label="Copy" className="text-[10px]" />
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{brief.summary}</p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {brief.keywords.map(kw => (
                <span key={kw} className="px-2.5 py-1 rounded-md bg-white/[0.03] border border-white/[0.05] text-xs text-slate-400 font-mono">
                  {kw}
                </span>
              ))}
            </div>
          </motion.div>
        );

      case "seo":
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <div className="flex justify-between mb-2">
                  <span className="text-xs text-slate-500 font-medium">SEO Title</span>
                  <span className="text-[10px] font-mono text-emerald-400">{brief.seo_title.length}/60</span>
                </div>
                <p className="text-sm text-white font-medium">{brief.seo_title}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <div className="flex justify-between mb-2">
                  <span className="text-xs text-slate-500 font-medium">Meta Description</span>
                  <span className="text-[10px] font-mono text-emerald-400">{brief.meta_description.length}/160</span>
                </div>
                <p className="text-sm text-slate-300 line-clamp-3">{brief.meta_description}</p>
              </div>
            </div>
          </motion.div>
        );

      case "fact-check":
        const hasFlags = brief.fact_check_flags && brief.fact_check_flags.length > 0;
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-black/20 border border-white/[0.04]">
              <div className="w-16 h-16 relative flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path className="text-white/10" strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" stroke="currentColor" strokeWidth="3" fill="none" />
                  <path className="text-emerald-500 transition-all duration-1000" strokeDasharray={`${brief.confidence_score * 100}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" stroke="currentColor" strokeWidth="3" fill="none" />
                </svg>
                <span className="text-sm font-mono font-bold text-white">{Math.round(brief.confidence_score * 100)}%</span>
              </div>
              <div>
                <p className="text-sm font-medium text-white">Confidence Score</p>
                <p className="text-xs text-slate-500 mt-1">Based on source verification and hallucination detection models.</p>
              </div>
            </div>
            {hasFlags ? (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <p className="text-xs font-semibold text-amber-400 mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Verification Notes
                </p>
                <ul className="space-y-2">
                  {brief.fact_check_flags.map((flag, i) => (
                    <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                      <span className="text-amber-500 mt-0.5">•</span> {flag}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">✓</div>
                <div>
                  <p className="text-sm font-medium text-emerald-400">No flags detected</p>
                  <p className="text-xs text-emerald-500/70">Content appears factually consistent with source.</p>
                </div>
              </div>
            )}
          </motion.div>
        );

      case "insights":
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <span className="text-xs text-slate-500 font-mono">Classification</span>
              <p className="text-lg font-medium text-white mt-1">{cat}</p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <span className="text-xs text-slate-500 font-mono">Sentiment</span>
              <p className="text-lg font-medium text-white mt-1">{stats.sentiment}</p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <span className="text-xs text-slate-500 font-mono">Tone Analysis</span>
              <p className="text-lg font-medium text-white mt-1">{stats.tone}</p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <span className="text-xs text-slate-500 font-mono">Target Audience</span>
              <p className="text-lg font-medium text-white mt-1">General Public</p>
            </div>
          </motion.div>
        );

      case "analytics":
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] text-center">
              <p className="text-3xl font-display font-bold text-violet-400">{stats.words}</p>
              <span className="text-xs text-slate-500 font-mono mt-1 block">Word Count</span>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] text-center">
              <p className="text-3xl font-display font-bold text-cyan-400">{stats.readTime}m</p>
              <span className="text-xs text-slate-500 font-mono mt-1 block">Reading Time</span>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] text-center">
              <p className="text-3xl font-display font-bold text-emerald-400">{brief.readability_score.flesch_reading_ease}</p>
              <span className="text-xs text-slate-500 font-mono mt-1 block">Readability Score</span>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] text-center">
              <p className="text-3xl font-display font-bold text-blue-400">{brief.readability_score.grade_level}</p>
              <span className="text-xs text-slate-500 font-mono mt-1 block">Grade Level</span>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="nc-card flex flex-col h-full bg-black/40 backdrop-blur-2xl border-white/[0.08]"
    >
      {/* Header Tabs */}
      <div className="flex border-b border-white/[0.06] overflow-x-auto no-scrollbar p-2 gap-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap",
                isActive ? "text-white" : "text-slate-500 hover:text-slate-300"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white/10 rounded-lg"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <span>{tab.icon}</span>
                {tab.label}
              </span>
            </button>
          );
        })}
        
        <div className="ml-auto flex items-center pl-4 pr-1 gap-2">
          <button 
             onClick={() => isSaved ? onUnsave(brief.id) : onSave(brief)}
             className={cn(
               "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap",
               isSaved 
                ? "bg-indigo-500/20 text-indigo-300 border-indigo-500/40 hover:bg-indigo-500/30" 
                : "bg-white/5 text-slate-400 border-white/10 hover:bg-white/10 hover:text-white"
             )}
          >
            {isSaved ? (
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
            )}
            {isSaved ? "Saved" : "Save"}
          </button>
          
          <button 
             onClick={async () => {
               const uri = await generatePDFBlobUrl(brief);
               setPdfDataUri(uri);
             }}
             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 transition-all text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export PDF
          </button>
        </div>
      </div>

      {/* Tab Content Area */}
      <div className="p-6 flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <div key={activeTab}>
            {renderTabContent()}
          </div>
        </AnimatePresence>
      </div>

      {/* PDF Viewer Modal */}
      <AnimatePresence>
        {pdfDataUri && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-8"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="w-full max-w-5xl h-full flex flex-col bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10"
            >
              <div className="flex justify-between items-center p-4 bg-slate-900 border-b border-white/10">
                <h3 className="font-display font-bold text-white text-lg">PDF Preview</h3>
                <button 
                  onClick={() => setPdfDataUri(null)} 
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors text-sm font-medium border border-white/10"
                >
                  Close Preview
                </button>
              </div>
              <iframe src={pdfDataUri} className="w-full flex-1 bg-white" title="PDF Preview" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
