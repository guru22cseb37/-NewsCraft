import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./components/Sidebar";
import HeroSection from "./components/HeroSection";
import InputPanel from "./components/InputPanel";
import ResultCard from "./components/ResultCard";
import SkeletonLoader from "./components/SkeletonLoader";
import HistoryView from "./components/HistoryView";
import SavedBriefsView from "./components/SavedBriefsView";
import AnalyticsView from "./components/AnalyticsView";
import TemplatesView from "./components/TemplatesView";
import SettingsView from "./components/SettingsView";
import NeuralBackground from "./components/ui/NeuralBackground";
import { generateBrief } from "./api/newscraftApi";
import { useHistory } from "./hooks/useHistory";
import { useSavedBriefs } from "./hooks/useSavedBriefs";
import { cn } from "./utils";

const BREADCRUMBS = {
  dashboard: "dashboard",
  history: "history",
  saved: "saved",
  templates: "templates",
  analytics: "analytics",
  settings: "settings",
};

function Header({ activeNav, onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 h-16 flex items-center justify-between border-b border-white/[0.04] bg-black/40 backdrop-blur-md px-6 gap-4 shrink-0">
      <button onClick={onToggleSidebar} className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] text-slate-500 hover:text-white hover:bg-white/[0.04] transition-all">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>
      </button>
      <div className="flex items-center gap-2 text-xs font-mono text-slate-700">
        <span>newscraft</span>
        <span>/</span>
        <span className="text-slate-400 capitalize">{BREADCRUMBS[activeNav] || "dashboard"}</span>
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <div className="hidden sm:flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-mono text-slate-600">Core Active</span>
        </div>
      </div>
    </header>
  );
}

function ErrorBanner({ error, onRetry, onDismiss }) {
  if (!error) return null;
  return (
    <div className="animate-fade-in-up flex items-start justify-between gap-4 rounded-2xl
      border border-red-500/20 bg-red-500/[0.07] backdrop-blur-sm px-5 py-4 mb-5"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center
          rounded-lg bg-red-500/15 border border-red-500/20">
          <svg className="h-4 w-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-red-300">Could not generate brief</p>
          <p className="mt-0.5 text-xs text-red-400/70 leading-snug">{error.message}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg border border-red-500/25 px-3 py-1.5 text-xs
              font-semibold text-red-300 hover:bg-red-500/10 transition-colors"
          >
            Retry
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-lg px-2 py-1.5 text-xs text-red-600 hover:text-red-400 transition-colors"
          aria-label="Dismiss error"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="nc-card flex min-h-[500px] items-center justify-center p-10 text-center bg-black/20 backdrop-blur-md border-white/[0.04]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-6"
      >
        <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/10 to-indigo-600/10 border border-violet-500/10 shadow-glow-sm">
          <svg className="h-10 w-10 text-violet-400/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /></svg>
        </div>
        <div>
          <p className="font-display text-xl font-bold text-white tracking-tight">AI Command Center</p>
          <p className="mt-2 text-sm text-slate-500 max-w-sm leading-relaxed">Provide context on the left to initialize the intelligence pipeline.</p>
        </div>
      </motion.div>
    </div>
  );
}

function DashboardView({
  inputType, onInputTypeChange, content, onContentChange,
  onGenerate, isLoading, skipVerification, onSkipVerificationChange,
  brief, error, onRetry, onDismissError,
  isSaved, onSaveBrief, onUnsaveBrief
}) {
  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex flex-col"
    >
      <HeroSection />
      <main className="flex-1 px-4 sm:px-6 py-6 pb-24">
        <div className="max-w-[1400px] mx-auto">
          <ErrorBanner error={error} onRetry={onRetry} onDismiss={onDismissError} />
          <div className="grid gap-6 lg:grid-cols-[400px_1fr] xl:grid-cols-[480px_1fr] items-start">
            <InputPanel
              inputType={inputType} onInputTypeChange={onInputTypeChange}
              content={content} onContentChange={onContentChange}
              onGenerate={onGenerate} isLoading={isLoading}
              skipVerification={skipVerification} onSkipVerificationChange={onSkipVerificationChange}
            />
            <div className="min-w-0">
              {isLoading ? <SkeletonLoader /> : brief ? (
                <ResultCard 
                  brief={brief} 
                  isSaved={brief && isSaved(brief.id)}
                  onSave={onSaveBrief}
                  onUnsave={onUnsaveBrief}
                />
              ) : <EmptyState />}
            </div>
          </div>
        </div>
      </main>
    </motion.div>
  );
}

export default function App() {
  const { history, addToHistory, clearHistory } = useHistory();
  const { savedBriefs, saveBrief, unsaveBrief, isSaved, clearSavedBriefs } = useSavedBriefs();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeNav, setActiveNav] = useState("dashboard");

  const [inputType, setInputType] = useState("article");
  const [content, setContent] = useState("");
  const [skipVerification, setSkipVerification] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [brief, setBrief] = useState(null);
  const [error, setError] = useState(null);

  const runGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setBrief(null);
    try {
      const result = await generateBrief({ inputType, content, skipVerification });
      setBrief(result);
      addToHistory(result);
    } catch (err) {
      console.error(err);
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (item) => {
    setBrief(item);
    setError(null);
    setActiveNav("dashboard");
  };

  const handleSelectTemplate = (template) => {
    setContent(template.prompt);
    setInputType("topic");
    setBrief(null);
    setError(null);
    setActiveNav("dashboard");
  };

  const renderView = () => {
    switch (activeNav) {
      case "history":
        return <motion.div key="history" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><HistoryView history={history} onSelect={handleSelectHistory} onClear={clearHistory} /></motion.div>;
      case "templates":
        return <motion.div key="templates" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><TemplatesView onSelectTemplate={handleSelectTemplate} /></motion.div>;
      case "settings":
        return <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><SettingsView skipVerification={skipVerification} onSkipVerificationChange={setSkipVerification} historyCount={history.length} onClearHistory={clearHistory} /></motion.div>;
      case "saved":
        return <motion.div key="saved" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><SavedBriefsView savedBriefs={savedBriefs} onSelect={handleSelectHistory} onClear={clearSavedBriefs} /></motion.div>;
      case "analytics":
        return <motion.div key="analytics" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}><AnalyticsView history={history} savedBriefs={savedBriefs} /></motion.div>;
      default:
        return (
          <DashboardView
            key="dashboard"
            inputType={inputType} onInputTypeChange={setInputType}
            content={content} onContentChange={setContent}
            onGenerate={runGenerate} isLoading={isLoading}
            skipVerification={skipVerification} onSkipVerificationChange={setSkipVerification}
            brief={brief}
            error={error}
            onRetry={runGenerate}
            onDismissError={() => setError(null)}
            isSaved={isSaved}
            onSaveBrief={saveBrief}
            onUnsaveBrief={unsaveBrief}
          />
        );
    }
  };

  return (
    <div className="min-h-screen text-slate-200 font-body relative overflow-hidden bg-black">
      <NeuralBackground />
      
      <Sidebar
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(o => !o)}
        history={history}
        onSelectHistory={handleSelectHistory}
        activeItem={activeNav}
        onNavChange={setActiveNav}
      />

      <div className={cn("relative z-10 flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]", sidebarOpen ? "lg:ml-[280px]" : "lg:ml-[80px]", "mb-16 lg:mb-0")}>
        <Header activeNav={activeNav} onToggleSidebar={() => setSidebarOpen(o => !o)} />
        <AnimatePresence mode="wait">
          {renderView()}
        </AnimatePresence>
      </div>
    </div>
  );
}
