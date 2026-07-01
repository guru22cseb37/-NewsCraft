import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils";
import { Search, History, LayoutTemplate, Settings, Bookmark, User, LayoutDashboard, BarChart2 } from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "history", label: "History", icon: History },
  { id: "saved", label: "Saved Briefs", icon: Bookmark },
  { id: "templates", label: "Templates", icon: LayoutTemplate },
  { id: "analytics", label: "Analytics", icon: BarChart2 },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ open, onToggle, history, onSelectHistory, activeItem, onNavChange }) {
  const [search, setSearch] = useState("");

  const recentHistory = history.filter(h => h.headline.toLowerCase().includes(search.toLowerCase())).slice(0, 5);

  return (
    <>
      <motion.aside
        initial={false}
        animate={{ width: open ? 280 : 80 }}
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
        className="fixed left-0 top-0 h-full z-40 flex flex-col border-r border-white/[0.05] bg-black/60 backdrop-blur-3xl hidden lg:flex overflow-hidden"
      >
        {/* Logo Area */}
        <div className="flex h-16 items-center px-6 shrink-0 border-b border-white/[0.05]">
          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-glow-sm">
            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
            </svg>
            <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
          </div>
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="ml-3 whitespace-nowrap"
              >
                <p className="font-display text-sm font-bold text-white tracking-tight leading-none">NewsCraft</p>
                <p className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-500 mt-1">Workspace</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Search */}
        <AnimatePresence>
          {open && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-4 py-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search briefs..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.06] rounded-lg py-2 pl-9 pr-3 text-sm text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-violet-500/50 transition-colors"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nav Links */}
        <nav className={cn("flex flex-col gap-1 mt-2 shrink-0", open ? "px-4" : "px-2")}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavChange?.(item.id)}
                className={cn(
                  "relative flex items-center h-10 rounded-lg transition-colors group",
                  open ? "px-3 justify-start" : "justify-center"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebarActiveIndicator"
                    className="absolute inset-0 bg-white/[0.05] border border-white/[0.08] rounded-lg"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <Icon className={cn("w-[18px] h-[18px] relative z-10 transition-colors", isActive ? "text-violet-400" : "text-slate-500 group-hover:text-slate-300")} />
                <AnimatePresence>
                  {open && (
                    <motion.span
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className={cn("ml-3 text-sm font-medium relative z-10 whitespace-nowrap", isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200")}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </nav>

        {/* Recent Activity Timeline */}
        <AnimatePresence>
          {open && history.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 overflow-y-auto mt-6 px-4">
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600 mb-3 px-2">Recent Activity</p>
              <div className="flex flex-col gap-1">
                {recentHistory.map((h, i) => (
                  <button
                    key={i}
                    onClick={() => onSelectHistory(h)}
                    className="text-left px-3 py-2 rounded-lg hover:bg-white/[0.03] transition-colors"
                  >
                    <p className="text-xs text-slate-300 truncate font-medium">{h.headline}</p>
                    <p className="text-[10px] text-slate-500 mt-1 font-mono">{h.category}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* User Profile Footer */}
        <div className="mt-auto border-t border-white/[0.05] p-4">
          <div className={cn("flex items-center", open ? "justify-between" : "justify-center")}>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border border-white/10 shrink-0">
                <User className="w-4 h-4 text-slate-300" />
              </div>
              <AnimatePresence>
                {open && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="whitespace-nowrap overflow-hidden">
                    <p className="text-xs font-semibold text-white">Alex Editor</p>
                    <p className="text-[10px] text-slate-500 font-mono">Pro Plan</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <AnimatePresence>
              {open && (
                <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onToggle} className="p-1.5 rounded-lg hover:bg-white/[0.05] text-slate-500 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Expand button (only visible when collapsed) */}
        <AnimatePresence>
          {!open && (
            <motion.button
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={onToggle}
              className="absolute bottom-[22px] right-2 p-1.5 rounded-lg hover:bg-white/[0.05] text-slate-500 transition-colors z-50 bg-black"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </motion.button>
          )}
        </AnimatePresence>
      </motion.aside>
    </>
  );
}
