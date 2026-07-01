import { useState } from "react";

/**
 * TemplatesView — Pre-made prompt templates organised by category.
 * Clicking a template pre-fills the InputPanel and navigates back to Dashboard.
 */


const TEMPLATES = [
  // ── Technology ──────────────────────────────────────────────────
  {
    id: "t-ai-milestone",
    category: "Technology",
    categoryColor: "text-blue-400",
    categoryBg: "bg-blue-500/10",
    categoryBorder: "border-blue-500/20",
    icon: "⚡",
    title: "AI Breakthrough",
    description: "Major advancement in artificial intelligence research",
    prompt: "Researchers at a leading AI lab have unveiled a new multimodal model that achieves superhuman performance across reasoning, coding, and scientific discovery benchmarks, outperforming previous state-of-the-art systems by 40% on standardised tests.",
    tags: ["AI", "Research", "Technology"],
  },
  {
    id: "t-cybersecurity",
    category: "Technology",
    categoryColor: "text-blue-400",
    categoryBg: "bg-blue-500/10",
    categoryBorder: "border-blue-500/20",
    icon: "🔒",
    title: "Cybersecurity Breach",
    description: "Major data breach affecting millions of users",
    prompt: "A major cybersecurity breach has exposed the personal data of over 50 million users at a leading social media platform, including names, email addresses, and encrypted passwords. The company disclosed the breach after independent security researchers identified the vulnerability.",
    tags: ["Security", "Data", "Privacy"],
  },
  {
    id: "t-ev",
    category: "Technology",
    categoryColor: "text-blue-400",
    categoryBg: "bg-blue-500/10",
    categoryBorder: "border-blue-500/20",
    icon: "🚗",
    title: "Electric Vehicle Record",
    description: "New EV milestone in range and adoption",
    prompt: "The electric vehicle market reached a new milestone this quarter, with global sales surpassing 3 million units — a 60% year-over-year increase — as new models break the 500-mile range barrier and charging infrastructure expands to 100,000 public stations across North America.",
    tags: ["EV", "Climate", "Transport"],
  },

  // ── Business ─────────────────────────────────────────────────────
  {
    id: "t-fed",
    category: "Business",
    categoryColor: "text-cyan-400",
    categoryBg: "bg-cyan-500/10",
    categoryBorder: "border-cyan-500/20",
    icon: "📈",
    title: "Federal Reserve Rate Decision",
    description: "Central bank policy shift and market reaction",
    prompt: "The Federal Reserve announced a quarter-point interest rate cut today, citing cooling inflation data and a softening labour market. Markets rallied sharply following the decision, with the S&P 500 gaining 1.8% as investors priced in two additional cuts before year-end.",
    tags: ["Finance", "Economy", "Markets"],
  },
  {
    id: "t-startup-ipo",
    category: "Business",
    categoryColor: "text-cyan-400",
    categoryBg: "bg-cyan-500/10",
    categoryBorder: "border-cyan-500/20",
    icon: "💼",
    title: "Tech IPO",
    description: "Major technology company public offering",
    prompt: "A Silicon Valley AI startup that develops enterprise automation software went public today at a valuation of $12 billion, raising $800 million in its initial public offering. The stock surged 35% on its first trading day amid strong institutional demand.",
    tags: ["IPO", "Startup", "Finance"],
  },
  {
    id: "t-merger",
    category: "Business",
    categoryColor: "text-cyan-400",
    categoryBg: "bg-cyan-500/10",
    categoryBorder: "border-cyan-500/20",
    icon: "🤝",
    title: "Corporate Merger",
    description: "Major acquisition shaping an industry",
    prompt: "Two of the world's largest pharmaceutical companies have announced a $45 billion merger that would create the industry's third-largest entity by revenue. The deal, subject to regulatory approval, aims to combine drug pipelines and accelerate oncology research.",
    tags: ["M&A", "Pharma", "Business"],
  },

  // ── Politics ─────────────────────────────────────────────────────
  {
    id: "t-climate-summit",
    category: "Politics",
    categoryColor: "text-purple-400",
    categoryBg: "bg-purple-500/10",
    categoryBorder: "border-purple-500/20",
    icon: "🏛️",
    title: "Climate Summit Agreement",
    description: "International climate policy breakthrough",
    prompt: "World leaders at the UN Climate Summit reached a landmark agreement committing 190 nations to a 50% reduction in carbon emissions by 2035, with a $500 billion green transition fund to support developing nations. The accord was hailed as the most significant climate deal since the Paris Agreement.",
    tags: ["Climate", "UN", "Policy"],
  },
  {
    id: "t-election",
    category: "Politics",
    categoryColor: "text-purple-400",
    categoryBg: "bg-purple-500/10",
    categoryBorder: "border-purple-500/20",
    icon: "🗳️",
    title: "Election Result",
    description: "Significant electoral outcome and implications",
    prompt: "In a closely contested election, the centre-left coalition secured a narrow majority in parliament, winning 52% of the popular vote and 278 seats. The incoming government has pledged sweeping reforms to healthcare, housing, and the digital economy in its first 100 days.",
    tags: ["Election", "Democracy", "Government"],
  },

  // ── Health ────────────────────────────────────────────────────────
  {
    id: "t-vaccine",
    category: "Health",
    categoryColor: "text-emerald-400",
    categoryBg: "bg-emerald-500/10",
    categoryBorder: "border-emerald-500/20",
    icon: "💉",
    title: "Vaccine Breakthrough",
    description: "New vaccine showing exceptional efficacy",
    prompt: "Clinical trial results published in The Lancet show that a novel mRNA vaccine candidate for pancreatic cancer demonstrated 78% efficacy in preventing recurrence in early-stage patients, marking a potential turning point in one of medicine's most difficult-to-treat cancers.",
    tags: ["Vaccine", "Cancer", "Medical"],
  },
  {
    id: "t-mental-health",
    category: "Health",
    categoryColor: "text-emerald-400",
    categoryBg: "bg-emerald-500/10",
    categoryBorder: "border-emerald-500/20",
    icon: "🧠",
    title: "Mental Health Crisis",
    description: "Rising mental health challenges and responses",
    prompt: "A new WHO report reveals that global rates of anxiety and depression have surged 35% since 2020, with young adults aged 18–29 most severely affected. The report calls for governments to double mental health funding and integrate digital therapy tools into national health systems.",
    tags: ["Mental Health", "WHO", "Youth"],
  },

  // ── Science ───────────────────────────────────────────────────────
  {
    id: "t-space",
    category: "Science",
    categoryColor: "text-teal-400",
    categoryBg: "bg-teal-500/10",
    categoryBorder: "border-teal-500/20",
    icon: "🚀",
    title: "Space Discovery",
    description: "Landmark astronomical or space exploration finding",
    prompt: "NASA's James Webb Space Telescope has identified complex organic molecules in the atmosphere of an exoplanet 120 light-years away, marking the first credible detection of potential biosignatures outside our solar system and reigniting scientific debate about the possibility of extraterrestrial life.",
    tags: ["NASA", "Space", "Astronomy"],
  },
  {
    id: "t-environment",
    category: "Environment",
    categoryColor: "text-green-400",
    categoryBg: "bg-green-500/10",
    categoryBorder: "border-green-500/20",
    icon: "🌿",
    title: "Climate Tipping Point",
    description: "Environmental warning on critical thresholds",
    prompt: "A consortium of climate scientists has warned that the West Antarctic ice sheet has passed an irreversible tipping point, locking in at least 1.8 metres of sea level rise over the coming centuries. The findings, published in Nature, are expected to accelerate coastal adaptation planning globally.",
    tags: ["Climate", "Environment", "Science"],
  },
];

const CATEGORIES = ["All", "Technology", "Business", "Politics", "Health", "Science", "Environment"];

function TemplateCard({ template, onSelect, index }) {
  return (
    <div
      className="group nc-card p-5 flex flex-col gap-4 animate-fade-in-up
        hover:border-violet-500/25 hover:shadow-glow-sm transition-all duration-250"
      style={{ animationDelay: `${index * 35}ms` }}
    >
      {/* Category badge */}
      <div className="flex items-center justify-between">
        <span className={`nc-tag text-[11px] gap-1 ${template.categoryBg} ${template.categoryBorder} ${template.categoryColor}`}>
          <span>{template.icon}</span>
          {template.category}
        </span>
      </div>

      {/* Title + description */}
      <div className="flex-1">
        <h3 className="font-display text-base font-bold text-white leading-snug group-hover:text-violet-100 transition-colors">
          {template.title}
        </h3>
        <p className="mt-1 text-xs text-slate-400 leading-relaxed">{template.description}</p>
      </div>

      {/* Prompt preview */}
      <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2 font-mono bg-white/[0.02]
        border border-white/[0.04] rounded-lg p-2">
        "{template.prompt.slice(0, 100)}…"
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5">
        {template.tags.map(tag => (
          <span key={tag} className="rounded-full border border-white/[0.06] bg-white/[0.02]
            px-2 py-0.5 text-[10px] font-mono text-slate-400">
            {tag}
          </span>
        ))}
      </div>

      {/* Use button */}
      <button
        type="button"
        onClick={() => onSelect(template)}
        className="mt-auto w-full rounded-xl border border-violet-500/25 bg-violet-500/[0.07]
          py-2.5 text-sm font-semibold text-violet-300
          hover:bg-violet-500/15 hover:border-violet-500/40 hover:text-violet-200
          transition-all duration-200 flex items-center justify-center gap-2"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Use Template
      </button>
    </div>
  );
}

export default function TemplatesView({ onSelectTemplate }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = activeCategory === "All"
    ? TEMPLATES
    : TEMPLATES.filter(t => t.category === activeCategory);

  return (
    <div className="flex-1 px-4 sm:px-6 py-6 animate-fade-in">
      <div className="max-w-[1300px] mx-auto">

        {/* Page header */}
        <div className="mb-8">
          <h2 className="font-display text-2xl font-bold text-white tracking-tight">Templates</h2>
          <p className="mt-1 text-sm text-slate-400">
            Pre-made story prompts — click any to instantly pre-fill and generate a brief.
          </p>
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`
                rounded-full px-4 py-1.5 text-xs font-semibold border transition-all duration-200
                ${activeCategory === cat
                  ? "border-violet-500/40 bg-violet-500/15 text-violet-300"
                  : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:text-slate-200 hover:border-white/15"
                }
              `}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Templates grid */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((template, i) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={onSelectTemplate}
              index={i}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

