import { useMemo } from "react";
import { motion } from "framer-motion";

function StatCard({ title, value, subtitle, icon, colorClass, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="nc-card p-6 flex flex-col gap-2 bg-white/[0.02] border border-white/[0.05]"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-400">{title}</span>
        <span className="text-xl">{icon}</span>
      </div>
      <div className="mt-2">
        <span className={`text-4xl font-display font-bold ${colorClass}`}>{value}</span>
      </div>
      {subtitle && <p className="text-xs text-slate-500 font-mono mt-1">{subtitle}</p>}
    </motion.div>
  );
}

export default function AnalyticsView({ history, savedBriefs }) {
  const stats = useMemo(() => {
    const totalGenerated = history.length;
    const totalSaved = savedBriefs.length;
    
    if (totalGenerated === 0) {
      return { totalGenerated, totalSaved, avgConfidence: 0, topCategory: "N/A", avgWords: 0 };
    }

    let totalConfidence = 0;
    let totalWords = 0;
    const categories = {};

    history.forEach(brief => {
      totalConfidence += brief.confidence_score || 0;
      const words = brief.summary ? brief.summary.split(/\s+/).length : 0;
      totalWords += words;
      const cat = brief.category || "Other";
      categories[cat] = (categories[cat] || 0) + 1;
    });

    const avgConfidence = Math.round((totalConfidence / totalGenerated) * 100);
    const avgWords = Math.round(totalWords / totalGenerated);
    
    let topCategory = "N/A";
    let maxCount = 0;
    for (const [cat, count] of Object.entries(categories)) {
      if (count > maxCount) {
        maxCount = count;
        topCategory = cat;
      }
    }

    return { totalGenerated, totalSaved, avgConfidence, topCategory, avgWords };
  }, [history, savedBriefs]);

  return (
    <div className="flex-1 px-4 sm:px-6 py-6 animate-fade-in">
      <div className="max-w-[1300px] mx-auto">
        {/* Page header */}
        <div className="mb-8">
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">Analytics</h2>
          <p className="mt-1 text-sm text-slate-400">Real-time statistics across all generated briefs.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard 
            title="Total Generated" 
            value={stats.totalGenerated} 
            subtitle="Briefs processed so far" 
            icon="📝" 
            colorClass="text-white"
            delay={0.1}
          />
          <StatCard 
            title="Total Saved" 
            value={stats.totalSaved} 
            subtitle="Bookmarked for later" 
            icon="🔖" 
            colorClass="text-indigo-400"
            delay={0.15}
          />
          <StatCard 
            title="Average Confidence" 
            value={`${stats.avgConfidence}%`} 
            subtitle="Fact-checking score" 
            icon="🛡️" 
            colorClass="text-emerald-400"
            delay={0.2}
          />
          <StatCard 
            title="Top Category" 
            value={stats.topCategory} 
            subtitle="Most common topic" 
            icon="📊" 
            colorClass="text-cyan-400"
            delay={0.25}
          />
          <StatCard 
            title="Avg Word Count" 
            value={stats.avgWords} 
            subtitle="Words per summary" 
            icon="📏" 
            colorClass="text-violet-400"
            delay={0.3}
          />
        </div>
      </div>
    </div>
  );
}
