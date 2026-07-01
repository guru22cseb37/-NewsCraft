import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TiltCard from "./ui/TiltCard";

const TYPING_PHRASES = [
  "Generating Headlines...",
  "Extracting Context...",
  "Checking Facts...",
  "Optimizing SEO..."
];

const STATS = [
  { value: "1000+", label: "Briefs Generated" },
  { value: "95%", label: "Factual Accuracy" },
  { value: "<3s", label: "Generation Time" },
  { value: "24/7", label: "AI Processing" },
];

export default function HeroSection() {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % TYPING_PHRASES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative overflow-hidden py-16 px-6">
      
      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
        {/* Animated AI Pulse Badge */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 rounded-full border border-violet-500/25
            bg-violet-500/[0.08] px-4 py-1.5 text-xs font-semibold text-violet-300 backdrop-blur-xl mb-8"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-400" />
          </span>
          <div className="w-[150px] text-left">
            <AnimatePresence mode="wait">
              <motion.span
                key={phraseIndex}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3 }}
                className="absolute"
              >
                {TYPING_PHRASES[phraseIndex]}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-display text-4xl sm:text-5xl lg:text-7xl font-bold leading-[1.1] tracking-tight text-white"
        >
          Intelligence at <br/>
          <span className="shimmer-text">Mach Speed.</span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 text-slate-400 text-base sm:text-lg leading-relaxed max-w-2xl"
        >
          Transform raw information into structured, SEO-optimized news briefs instantly. Powered by Groq AI and designed for modern storytelling.
        </motion.p>

        {/* Live Metrics Layout */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, staggerChildren: 0.1 }}
          className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-3xl"
        >
          {STATS.map((stat, i) => (
            <TiltCard key={i} className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-5 backdrop-blur-xl
              hover:border-violet-500/30 transition-colors">
              <div className="flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-display font-bold text-white mb-1">{stat.value}</span>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">{stat.label}</span>
              </div>
            </TiltCard>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
