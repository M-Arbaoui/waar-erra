"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, ExternalLink, TrendingUp, Brain, BarChart3, Zap, Building2 } from "lucide-react";
import type { UserLite } from "@/lib/api";
import { generateTips, computeEconomyScore, COMPANY_TIERS, ITEM_CHAINS } from "@/lib/strategy";
import TierBadge from "./TierBadge";
import StatCard from "./StatCard";
import MarketTab from "./MarketTab";
import AIAdvisor from "./AIAdvisor";
import PlayerAvatar from "./PlayerAvatar";

const TABS = [
  { id: "overview",  label: "Overview",   icon: BarChart3   },
  { id: "economy",   label: "Economy",    icon: TrendingUp  },
  { id: "companies", label: "Companies",  icon: Building2   },
  { id: "strategy",  label: "Strategy",   icon: Zap         },
  { id: "market",    label: "Market",     icon: BarChart3   },
  { id: "ai",        label: "AI Advisor", icon: Brain       },
] as const;

type TabId = typeof TABS[number]["id"];

export default function PlayerDashboard({ user }: { user: UserLite }) {
  const [tab, setTab] = useState<TabId>("overview");
  const [searchVal, setSearchVal] = useState("");
  const tips = generateTips(user);
  const econScore = computeEconomyScore(user);
  const criticalCount = tips.filter(t => t.priority === "critical").length;
  const lv = user.leveling;
  const lastSeen = user.dates?.lastConnectionAt
    ? new Date(user.dates.lastConnectionAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })
    : "Unknown";

  return (
    <div className="min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Top stripe */}
      <div className="h-px w-full" style={{ background: "linear-gradient(90deg,transparent,var(--accent),transparent)" }} />

      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center gap-3 px-5 py-3"
        style={{ background: "rgba(12,14,15,0.94)", backdropFilter: "blur(16px)", borderBottom: "1px solid var(--border)" }}>
        <Link href="/" className="flex items-center gap-1.5 text-xs transition-opacity hover:opacity-60"
          style={{ color: "var(--muted)" }}>
          <ArrowLeft size={13} /> Home
        </Link>
        <span style={{ color: "var(--muted2)" }}>/</span>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md overflow-hidden flex-shrink-0">
            <PlayerAvatar username={user.username} size={20} />
          </div>
          <span className="text-sm font-semibold">{user.username}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-md font-medium"
            style={{ background: user.isActive ? "rgba(16,185,129,0.1)" : "rgba(107,114,128,0.1)", color: user.isActive ? "var(--accent)" : "var(--muted)" }}>
            {user.isActive ? "● Active" : "○ Away"}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <form onSubmit={e => { e.preventDefault(); if (searchVal.trim()) window.location.href = `/player/${encodeURIComponent(searchVal.trim())}`; }}
            className="hidden sm:block">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--muted2)" }} />
              <input value={searchVal} onChange={e => setSearchVal(e.target.value)}
                placeholder="Search player..." className="pl-7 pr-3 py-1.5 rounded-lg text-xs outline-none"
                style={{ background: "var(--bg3)", border: "1px solid var(--border)", color: "var(--text)", width: 140 }}
                onFocus={e => e.target.style.borderColor = "var(--accent)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"} />
            </div>
          </form>
          <a href="https://warera.io" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium"
            style={{ background: "var(--accent)", color: "white" }}>
            Play <ExternalLink size={10} />
          </a>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Profile card */}
        <div className="card p-5 mb-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 rounded-xl overflow-hidden"
              style={{ boxShadow: "0 0 0 2px rgba(16,185,129,0.3)" }}>
              <PlayerAvatar username={user.username} size={64} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h1 className="text-lg font-bold">{user.username}</h1>
                <span className="text-xs px-2 py-0.5 rounded-md font-medium"
                  style={{ background: "rgba(16,185,129,0.1)", color: "var(--accent)", border: "1px solid rgba(16,185,129,0.15)" }}>
                  Level {lv.level}
                </span>
                {criticalCount > 0 && (
                  <button onClick={() => setTab("strategy")}
                    className="text-xs px-2 py-0.5 rounded-md font-medium"
                    style={{ background: "rgba(239,68,68,0.1)", color: "var(--red)", border: "1px solid rgba(239,68,68,0.2)" }}>
                    {criticalCount} critical action{criticalCount > 1 ? "s" : ""}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-3 text-xs" style={{ color: "var(--muted)" }}>
                <span>🌍 {user.country}</span>
                <span>🕐 {lastSeen}</span>
                <span>✨ {lv.totalXp.toLocaleString()} XP</span>
                {lv.availableSkillPoints > 0 && (
                  <span className="font-semibold" style={{ color: "var(--gold)" }}>⚡ {lv.availableSkillPoints} skill points!</span>
                )}
              </div>
            </div>
          </div>

          {/* Economy score ring */}
          <div className="flex items-center gap-5 flex-shrink-0">
            <div className="text-center">
              <div className="relative w-16 h-16 mx-auto">
                <svg viewBox="0 0 64 64" style={{ transform: "rotate(-90deg)", position: "absolute", inset: 0 }}>
                  <circle cx="32" cy="32" r="27" fill="none" stroke="var(--bg3)" strokeWidth="5" />
                  <circle cx="32" cy="32" r="27" fill="none"
                    stroke={econScore > 60 ? "var(--accent)" : econScore > 30 ? "var(--gold)" : "var(--red)"}
                    strokeWidth="5" strokeLinecap="round"
                    strokeDasharray={`${(econScore / 100) * 169.6} 169.6`} />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-base font-bold" style={{ color: econScore > 60 ? "var(--accent)" : econScore > 30 ? "var(--gold)" : "var(--red)" }}>
                    {econScore}
                  </span>
                </div>
              </div>
              <div className="text-[10px] mt-1" style={{ color: "var(--muted)" }}>Economy</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold mb-1">Wealth rank</div>
              <div className="text-lg font-bold" style={{ color: "var(--gold)" }}>
                #{(user.rankings.userWealth?.rank ?? 0).toLocaleString()}
              </div>
              <TierBadge tier={user.rankings.userWealth?.tier ?? "bronze"} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {TABS.map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            const isAI = t.id === "ai";
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap flex-shrink-0"
                style={{
                  background: active ? (isAI ? "var(--purple)" : "var(--accent)") : "var(--bg2)",
                  color: active ? "white" : "var(--muted)",
                  border: `1px solid ${active ? "transparent" : "var(--border)"}`,
                  boxShadow: active ? `0 2px 12px ${isAI ? "rgba(139,92,246,0.3)" : "rgba(16,185,129,0.25)"}` : "none",
                }}>
                <Icon size={12} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="fade-up">
          {tab === "overview"  && <OverviewTab user={user} />}
          {tab === "economy"   && <EconomyTab user={user} />}
          {tab === "companies" && <CompaniesTab user={user} />}
          {tab === "strategy"  && <StrategyTab user={user} tips={tips} econScore={econScore} />}
          {tab === "market"    && <MarketTab />}
          {tab === "ai"        && <div className="card p-5"><AIAdvisor user={user} /></div>}
        </div>
      </div>
    </div>
  );
}

// ─── Overview ─────────────────────────────────────────────────────
function OverviewTab({ user }: { user: UserLite }) {
  const s = user.skills;
  const lv = user.leveling;
  const r = user.rankings;

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon="📊" label="Level" value={lv.level} sub={`${lv.totalXp.toLocaleString()} XP`} />
        <StatCard icon="🏭" label="Companies" value={s.companies?.total ?? 0} sub="slots available" accent="var(--accent)" />
        <StatCard icon="💰" label="Wealth rank" value={`#${(r.userWealth?.rank ?? 0).toLocaleString()}`}
          sub={r.userWealth?.tier ?? "bronze"} accent="var(--gold)" />
        <StatCard icon="⚡" label="Skill Points" value={lv.availableSkillPoints}
          accent={lv.availableSkillPoints > 0 ? "var(--gold)" : undefined}
          sub={lv.availableSkillPoints > 0 ? "Unspent — allocate now" : `${lv.spentSkillPoints} spent`} />
      </div>

      {/* Economy skills at a glance */}
      <div className="card p-5">
        <div className="text-[10px] font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>
          Economy Skills
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { key: "entrepreneurship", label: "Entrepreneurship", color: "var(--accent)", emoji: "📈", desc: "Company income multiplier" },
            { key: "production",       label: "Production",       color: "var(--gold)",   emoji: "⚙️", desc: "Units produced per cycle" },
            { key: "companies",        label: "Company slots",    color: "var(--blue)",   emoji: "🏭", desc: "Number of companies" },
            { key: "management",       label: "Management",       color: "var(--purple)", emoji: "👥", desc: "Employee capacity" },
          ].map(({ key, label, color, emoji, desc }) => {
            const sk = s[key];
            if (!sk) return null;
            const level = sk.level ?? 0;
            const total = sk.total ?? 0;
            const pct = Math.min(100, (total / (key === "management" ? 20 : key === "companies" ? 8 : 10)) * 100);
            return (
              <div key={key}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-xs font-medium flex items-center gap-1.5">
                    <span>{emoji}</span>
                    <span>{label}</span>
                    {level > 0 && <span className="text-[10px] px-1 py-0.5 rounded" style={{ background: "var(--bg3)", color: "var(--muted)" }}>lv{level}</span>}
                  </span>
                  <span className="text-sm font-bold" style={{ color }}>{total}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "var(--bg3)" }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}66, ${color})`, transition: "width 0.6s ease" }} />
                </div>
                <div className="text-[10px] mt-1" style={{ color: "var(--muted2)" }}>{desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rankings (only economy ones) */}
      <div className="card p-5">
        <div className="text-[10px] font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>Rankings</div>
        <div className="grid sm:grid-cols-2 gap-x-8">
          {Object.entries(r).filter(([k]) => !k.toLowerCase().includes("damage")).map(([key, val]) => (
            <div key={key} className="flex items-center justify-between py-2.5 border-b"
              style={{ borderColor: "var(--border)" }}>
              <span className="text-xs capitalize" style={{ color: "var(--muted)" }}>
                {key.replace(/([A-Z])/g, " $1").toLowerCase()}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">#{val.rank.toLocaleString()}</span>
                <TierBadge tier={val.tier} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Economy ──────────────────────────────────────────────────────
function EconomyTab({ user }: { user: UserLite }) {
  const s = user.skills;
  const lv = user.leveling;

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon="📈" label="Entrepreneurship" value={s.entrepreneurship?.total ?? 0} sub={`Level ${s.entrepreneurship?.level ?? 0}`} accent="var(--accent)" />
        <StatCard icon="⚙️" label="Production" value={s.production?.total ?? 0} sub={`Level ${s.production?.level ?? 0}`} accent="var(--gold)" />
        <StatCard icon="👥" label="Management" value={s.management?.total ?? 0} sub="employee cap" accent="var(--purple)" />
        <StatCard icon="⭐" label="Daily XP left" value={lv.dailyXpLeft}
          accent={lv.dailyXpLeft > 0 ? "var(--gold)" : "var(--muted)"} sub="earn via work/trade" />
      </div>

      {/* Production bars */}
      <div className="card p-5">
        <div className="text-[10px] font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>Production Activity</div>
        <div className="grid sm:grid-cols-2 gap-5">
          {[
            { key: "entrepreneurship", label: "Entrepreneurship bar", color: "var(--accent)", emoji: "📈" },
            { key: "production",       label: "Production bar",       color: "var(--gold)",   emoji: "⚙️" },
          ].map(({ key, label, color, emoji }) => {
            const sk = s[key];
            if (!sk) return null;
            const cur = sk.currentBarValue ?? 0;
            const max = sk.total || 1;
            const pct = Math.min(100, (cur / max) * 100);
            return (
              <div key={key} className="card-sm p-4">
                <div className="flex justify-between items-end mb-3">
                  <div>
                    <div className="text-xs font-medium mb-0.5 flex items-center gap-1.5">{emoji} {label}</div>
                    <div className="text-[10px]" style={{ color: "var(--muted)" }}>Level {sk.level} · +{sk.hourlyBarRegen}/h regen</div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-bold" style={{ color }}>{cur.toFixed(1)}</div>
                    <div className="text-[10px]" style={{ color: "var(--muted)" }}>/ {max}</div>
                  </div>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--bg4)" }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color, transition: "width 0.6s ease" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Resource bars */}
      <div className="card p-5">
        <div className="text-[10px] font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>Player Resources</div>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { key: "health", label: "Health", color: "#22c55e", emoji: "❤️" },
            { key: "energy", label: "Energy", color: var_gold, emoji: "⚡" },
            { key: "hunger", label: "Hunger", color: "#a16207", emoji: "🍖" },
          ].map(({ key, label, color, emoji }) => {
            const sk = s[key];
            if (!sk) return null;
            const cur = sk.currentBarValue ?? 0;
            const max = sk.total || 1;
            const pct = Math.min(100, (cur / max) * 100);
            return (
              <div key={key}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="flex items-center gap-1">{emoji} <span style={{ color }}>{label}</span></span>
                  <span style={{ color: "var(--muted)" }}>{cur.toFixed(0)}/{max} · +{sk.hourlyBarRegen}/h</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--bg3)" }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const var_gold = "var(--gold)";

// ─── Companies ────────────────────────────────────────────────────
function CompaniesTab({ user }: { user: UserLite }) {
  const s = user.skills;
  const companySlots = s.companies?.total ?? 0;
  const entreLevel = s.entrepreneurship?.level ?? 0;
  const prodLevel = s.production?.level ?? 0;
  const mgmt = s.management?.total ?? 0;

  const recommended = COMPANY_TIERS.slice(0, companySlots > 0 ? Math.min(companySlots, 3) : 2);

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-3 gap-3">
        <StatCard icon="🏭" label="Company slots" value={companySlots} accent="var(--accent)" />
        <StatCard icon="👥" label="Max employees" value={mgmt} accent="var(--purple)" />
        <StatCard icon="📈" label="Income multiplier" value={`×${(1 + entreLevel * 0.1).toFixed(1)}`}
          sub="from entrepreneurship" accent="var(--gold)" />
      </div>

      {/* Recommended setup */}
      <div className="card p-5">
        <div className="text-[10px] font-semibold uppercase tracking-widest mb-1" style={{ color: "var(--muted)" }}>Recommended Company Setup</div>
        <div className="text-xs mb-4" style={{ color: "var(--muted2)" }}>
          Based on your {companySlots} slot{companySlots !== 1 ? "s" : ""} and skill levels
        </div>
        <div className="flex flex-col gap-3">
          {recommended.map((co, i) => (
            <div key={co.type} className="flex items-start gap-3 p-3 rounded-xl"
              style={{ background: "var(--bg3)", border: "1px solid var(--border)" }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold"
                style={{ background: "rgba(16,185,129,0.12)", color: "var(--accent)" }}>
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold">{co.type} Company</span>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }, (_, j) => (
                      <div key={j} className="w-1.5 h-1.5 rounded-full"
                        style={{ background: j < co.profitRating ? "var(--accent)" : "var(--bg4)" }} />
                    ))}
                  </div>
                </div>
                <div className="text-xs mb-1.5" style={{ color: "var(--muted)" }}>{co.note}</div>
                <div className="flex flex-wrap gap-1">
                  {co.products.map(p => (
                    <span key={p} className="text-[10px] px-1.5 py-0.5 rounded-md font-medium"
                      style={{ background: "var(--bg4)", color: "var(--accent)", border: "1px solid var(--border)" }}>
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {companySlots === 0 && (
            <div className="text-center py-6" style={{ color: "var(--muted)" }}>
              <div className="text-2xl mb-2">🏭</div>
              <div className="text-sm font-medium mb-1">No company slots yet</div>
              <div className="text-xs">Invest skill points in the Companies skill to unlock slots</div>
            </div>
          )}
        </div>
      </div>

      {/* Production chains */}
      <div className="card p-5">
        <div className="text-[10px] font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>Production Chains — Best Margins</div>
        <div className="grid sm:grid-cols-2 gap-2">
          {Object.entries(ITEM_CHAINS).map(([, chain]) => (
            <div key={chain.output} className="flex items-center gap-3 p-3 rounded-xl"
              style={{ background: "var(--bg3)", border: "1px solid var(--border)" }}>
              <div className="flex items-center gap-2 text-xs flex-1">
                <span className="font-medium" style={{ color: "var(--muted)" }}>{chain.input}</span>
                <span style={{ color: "var(--muted2)" }}>→</span>
                <span className="font-semibold">{chain.output}</span>
              </div>
              <span className="text-xs font-bold" style={{ color: "var(--accent)" }}>{chain.margin}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 p-3 rounded-xl text-xs" style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)", color: "var(--muted)" }}>
          <strong style={{ color: "var(--accent)" }}>Key rule:</strong> Never sell raw materials directly. Always process first. Coca→cocain gives the best margin (~8x) but has a smaller buyer pool. Grain→bread and lead→lightAmmo are the most liquid.
        </div>
      </div>

      {/* Staffing guide */}
      <div className="card p-5">
        <div className="text-[10px] font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--muted)" }}>Staffing & Output</div>
        <div className="flex flex-col gap-2">
          {[
            { label: "Employees per company (optimal)", value: Math.max(1, Math.floor(mgmt / Math.max(companySlots, 1))), note: "workers hired" },
            { label: "Units per cycle (est.)", value: `~${Math.round((s.production?.total ?? 1) * Math.max(1, Math.floor(mgmt / Math.max(companySlots, 1))))}`, note: "per company" },
            { label: "Income multiplier", value: `×${(1 + entreLevel * 0.1).toFixed(1)}`, note: "entrepreneurship bonus" },
            { label: "Production regen", value: `+${s.production?.hourlyBarRegen ?? 0}/h`, note: "bar refill rate" },
          ].map(row => (
            <div key={row.label} className="flex items-center justify-between py-2.5 border-b" style={{ borderColor: "var(--border)" }}>
              <span className="text-xs" style={{ color: "var(--muted)" }}>{row.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold" style={{ color: "var(--accent)" }}>{row.value}</span>
                <span className="text-[10px]" style={{ color: "var(--muted2)" }}>{row.note}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Strategy ─────────────────────────────────────────────────────
const PRIORITY_CONFIG = {
  critical: { color: "var(--red)",    bg: "rgba(239,68,68,0.07)",   border: "rgba(239,68,68,0.2)",   label: "CRITICAL" },
  high:     { color: "var(--gold)",   bg: "rgba(245,158,11,0.07)",  border: "rgba(245,158,11,0.2)",  label: "HIGH" },
  medium:   { color: "var(--accent)", bg: "rgba(16,185,129,0.07)",  border: "rgba(16,185,129,0.2)",  label: "MEDIUM" },
  low:      { color: "var(--muted)",  bg: "var(--bg3)",             border: "var(--border)",          label: "LOW" },
};

import type { Tip } from "@/lib/strategy";

function StrategyTab({ user, tips, econScore }: { user: UserLite; tips: Tip[]; econScore: number }) {
  void user;
  const sc = econScore > 60 ? "var(--accent)" : econScore > 30 ? "var(--gold)" : "var(--red)";
  const advice = econScore < 30
    ? "Early stage. Invest every skill point in Entrepreneurship — nothing else matters right now."
    : econScore < 60
    ? "Growing. Open more company slots and push Production to level 5+."
    : "Strong foundation. Focus on market timing and processing chain optimization.";

  const grouped: Record<string, Tip[]> = {};
  for (const tip of tips) {
    if (!grouped[tip.priority]) grouped[tip.priority] = [];
    grouped[tip.priority].push(tip);
  }

  return (
    <div className="grid gap-4">
      {/* Score */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--muted)" }}>Economy Score</div>
          <div className="text-2xl font-bold" style={{ color: sc }}>{econScore}/100</div>
        </div>
        <div className="h-2 rounded-full overflow-hidden mb-3" style={{ background: "var(--bg3)" }}>
          <div className="h-full rounded-full" style={{ width: `${econScore}%`, background: `linear-gradient(90deg, ${sc}66, ${sc})`, transition: "width 0.6s" }} />
        </div>
        <p className="text-xs" style={{ color: "var(--muted)" }}>{advice}</p>
      </div>

      {/* Tips by priority */}
      {(["critical","high","medium","low"] as const).map(prio => {
        const group = grouped[prio];
        if (!group?.length) return null;
        const cfg = PRIORITY_CONFIG[prio];
        return (
          <div key={prio}>
            <div className="flex items-center gap-2 mb-2">
              <div className="h-px flex-1" style={{ background: "var(--border)" }} />
              <span className="text-[10px] font-bold tracking-widest px-2" style={{ color: cfg.color }}>{cfg.label}</span>
              <div className="h-px flex-1" style={{ background: "var(--border)" }} />
            </div>
            <div className="flex flex-col gap-2">
              {group.map(tip => (
                <div key={tip.id} className="p-4 rounded-xl" style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}>
                  <div className="flex items-start gap-3">
                    <span className="text-lg flex-shrink-0 mt-0.5">{tip.icon}</span>
                    <div className="flex-1">
                      <div className="text-sm font-semibold mb-1.5">{tip.title}</div>
                      <div className="text-xs leading-relaxed whitespace-pre-line" style={{ color: "var(--muted)" }}>{tip.desc}</div>
                      {tip.action && (
                        <div className="mt-2 text-xs font-semibold" style={{ color: cfg.color }}>→ {tip.action}</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
