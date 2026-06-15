"use client";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, TrendingUp, Brain, BarChart3, Building2, Zap } from "lucide-react";

const FEATURES = [
  { icon: <Building2 size={16} />, label: "Company Builder", desc: "Optimal slots, types & staffing for max income", color: "var(--accent)" },
  { icon: <TrendingUp size={16} />, label: "Market Intel", desc: "Live prices, order book, best time to sell", color: "var(--gold)" },
  { icon: <Brain size={16} />, label: "AI Strategist", desc: "Chat with Claude — get a personalized wealth plan", color: "var(--purple)" },
  { icon: <BarChart3 size={16} />, label: "Skill Optimizer", desc: "Where to spend points for maximum ROI", color: "var(--blue)" },
  { icon: <Zap size={16} />, label: "Production Chains", desc: "grain→bread, iron→steel — highest margin routes", color: "var(--orange)" },
  { icon: <Search size={16} />, label: "Wealth Ranking", desc: "Track net worth growth & tier progression", color: "var(--accent2)" },
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const go = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    router.push(`/player/${encodeURIComponent(query.trim())}`);
  }, [query, router]);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg)" }}>
      {/* Subtle top glow */}
      <div className="fixed top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(90deg, transparent, var(--accent), transparent)" }} />

      {/* Nav */}
      <nav className="flex items-center px-6 py-4 gap-3" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: "var(--accent)", boxShadow: "0 0 12px rgba(16,185,129,0.4)" }}>
          <TrendingUp size={14} color="white" />
        </div>
        <span className="font-semibold text-sm tracking-wide">WarEra Economy</span>
        <div className="ml-auto text-xs px-2 py-0.5 rounded-md" style={{ background: "var(--bg3)", color: "var(--muted)", border: "1px solid var(--border)" }}>
          Economy & Strategy
        </div>
      </nav>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-20">
        <div className="w-full max-w-lg text-center">
          {/* Label */}
          <div className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full mb-8"
            style={{ background: "rgba(16,185,129,0.08)", color: "var(--accent)", border: "1px solid rgba(16,185,129,0.2)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current" /> Economy Dashboard · AI-Powered
          </div>

          <h1 className="font-bold mb-4 leading-tight" style={{ fontSize: "clamp(1.8rem,5vw,2.8rem)", letterSpacing: "-0.02em" }}>
            Build wealth in WarEra.<br />
            <span style={{ color: "var(--accent)" }}>Know exactly what to do.</span>
          </h1>
          <p className="text-sm mb-10 mx-auto" style={{ color: "var(--muted)", maxWidth: 380, lineHeight: 1.7 }}>
            Enter any username to get a full economy breakdown, company strategy, and a live AI advisor that answers your specific questions.
          </p>

          {/* Search */}
          <form onSubmit={go} className="mb-12">
            <div className="relative">
              <Search size={16} style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", color: "var(--muted)", pointerEvents: "none" }} />
              <input type="text" value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Enter username..." autoFocus
                className="w-full py-3.5 pl-11 pr-32 rounded-xl outline-none text-sm"
                style={{ background: "var(--bg2)", border: "1px solid var(--border2)", color: "var(--text)" }}
                onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "0 0 0 3px rgba(16,185,129,0.08)"; }}
                onBlur={e => { e.target.style.borderColor = "var(--border2)"; e.target.style.boxShadow = "none"; }} />
              <button type="submit" disabled={loading || !query.trim()}
                className="absolute right-2 top-2 bottom-2 px-5 rounded-lg text-sm font-semibold text-white transition-all"
                style={{
                  background: query.trim() ? "var(--accent)" : "var(--bg4)",
                  color: query.trim() ? "white" : "var(--muted)",
                  cursor: loading ? "wait" : "pointer",
                }}>
                {loading ? "Loading..." : "Search"}
              </button>
            </div>
          </form>

          {/* Feature grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {FEATURES.map(f => (
              <div key={f.label} className="card-sm p-3.5 text-left"
                style={{ transition: "border-color 0.2s" }}
                onMouseOver={e => (e.currentTarget as HTMLElement).style.borderColor = "var(--border2)"}
                onMouseOut={e => (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"}>
                <div className="mb-2" style={{ color: f.color }}>{f.icon}</div>
                <div className="text-xs font-semibold mb-0.5">{f.label}</div>
                <div className="text-[11px] leading-relaxed" style={{ color: "var(--muted)" }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="py-4 text-center text-xs" style={{ color: "var(--muted2)", borderTop: "1px solid var(--border)" }}>
        Community tool · Not affiliated with WarEra · data from api2.warera.io
      </footer>
    </div>
  );
}
