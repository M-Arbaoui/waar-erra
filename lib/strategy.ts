import type { UserLite } from "./api";

export interface Tip {
  id: string;
  category: "company" | "market" | "skills" | "daily";
  priority: "critical" | "high" | "medium" | "low";
  icon: string;
  title: string;
  desc: string;
  action?: string;
}

export const ITEM_CHAINS: Record<string, { input: string; output: string; margin: string }> = {
  bread:      { input: "grain",     output: "bread",      margin: "~4x" },
  steak:      { input: "livestock", output: "steak",      margin: "~3.5x" },
  cookedFish: { input: "fish",      output: "cookedFish", margin: "~3x" },
  steel:      { input: "iron",      output: "steel",      margin: "~5x" },
  petroleum:  { input: "oil",       output: "petroleum",  margin: "~4x" },
  concrete:   { input: "limestone", output: "concrete",   margin: "~3x" },
  lightAmmo:  { input: "lead",      output: "lightAmmo",  margin: "~6x" },
  cocain:     { input: "coca",      output: "cocain",     margin: "~8x" },
};

export const COMPANY_TIERS: { type: string; products: string[]; profitRating: number; note: string }[] = [
  { type: "Ammo", products: ["lightAmmo", "ammo", "heavyAmmo"], profitRating: 5, note: "Highest demand — armies always buy" },
  { type: "Food", products: ["bread", "steak", "cookedFish"], profitRating: 4, note: "Steady demand, fast sell cycles" },
  { type: "Industrial", products: ["steel", "concrete"], profitRating: 4, note: "High price per unit, bulk buyers" },
  { type: "Narcotics", products: ["cocain"], profitRating: 5, note: "Highest margins but niche market" },
  { type: "Fuel", products: ["petroleum"], profitRating: 3, note: "Good margins, moderate demand" },
  { type: "Raw", products: ["grain", "iron", "oil", "limestone"], profitRating: 1, note: "Low margins — only sell unprocessed if no company" },
];

export function generateTips(u: UserLite): Tip[] {
  const s = u.skills;
  const lv = u.leveling;
  const tips: Tip[] = [];

  // CRITICAL: unspent skill points
  if (lv.availableSkillPoints > 0) {
    tips.push({
      id: "sp", category: "skills", priority: "critical",
      icon: "⚡",
      title: `${lv.availableSkillPoints} skill point${lv.availableSkillPoints > 1 ? "s" : ""} unspent — allocate now`,
      desc: `Each unspent point is lost income. If you have < 5 companies, spend on Entrepreneurship (each level = +10% company income). If companies are full, spend on Production (more goods per cycle). Management lets you hire more workers = more output.`,
      action: "Priority order: Entrepreneurship → Production → Companies → Management"
    });
  }

  if (lv.freeReset > 0) {
    tips.push({
      id: "reset", category: "skills", priority: "critical",
      icon: "🔄",
      title: `Free skill reset available (${lv.freeReset})`,
      desc: "You can respec all skill points for free. If you have points in combat skills but want to pivot to economy, now is the time to redistribute everything into Entrepreneurship, Production, Companies, and Management.",
      action: "Use at warera.io/skills before it expires"
    });
  }

  // Company slots
  const companySlots = s.companies?.total ?? 0;
  if (companySlots < 2) {
    tips.push({
      id: "comp0", category: "company", priority: "critical",
      icon: "🏭",
      title: "Open your first companies immediately",
      desc: "You have almost no company slots. Companies are your primary passive income. Each slot running a food or ammo company generates income every work cycle. Invest skill points in the Companies skill to unlock more slots.",
      action: "Spend skill points: Companies skill → open bread + lightAmmo companies"
    });
  } else if (companySlots < 4) {
    tips.push({
      id: "comp1", category: "company", priority: "high",
      icon: "🏭",
      title: `Only ${companySlots} company slots — expand`,
      desc: "Each additional company slot compounds your income. Ideal setup: 1 Bread company (grain→bread), 1 LightAmmo company (lead→lightAmmo), 1 Steel company (iron→steel). Add more as you unlock slots.",
      action: "Invest 2–3 skill points in Companies to unlock more slots"
    });
  }

  // Entrepreneurship
  const entreLevel = s.entrepreneurship?.level ?? 0;
  if (entreLevel < 3) {
    tips.push({
      id: "entre", category: "skills", priority: "critical",
      icon: "📈",
      title: "Entrepreneurship too low — your companies are underperforming",
      desc: `Entrepreneurship is level ${entreLevel}. This skill multiplies your company output. Level 1 = baseline, Level 5 = ~2.5x income, Level 10 = ~5x income. This is the most powerful economic skill in the game. Every point here beats any other investment.`,
      action: "Dump all available skill points into Entrepreneurship first"
    });
  } else if (entreLevel < 7) {
    tips.push({
      id: "entre2", category: "skills", priority: "high",
      icon: "📈",
      title: `Entrepreneurship level ${entreLevel} — room to grow significantly`,
      desc: `You're at level ${entreLevel}. Getting to level 10 will roughly double your current company income from here. Each level is a compounding multiplier. Keep investing skill points here until capped.`,
    });
  }

  // Production
  const prodLevel = s.production?.level ?? 0;
  if (prodLevel < 3) {
    tips.push({
      id: "prod", category: "skills", priority: "high",
      icon: "⚙️",
      title: `Production level ${prodLevel} — slow output per cycle`,
      desc: "Production controls how many units your companies produce per work cycle. Low production = fewer units = less revenue. After maxing Entrepreneurship, this is your next priority. Higher production also means more items to sell when prices spike.",
      action: "Invest in Production after Entrepreneurship reaches level 5+"
    });
  }

  // Management
  const mgmt = s.management?.total ?? 0;
  if (mgmt < 8 && companySlots > 1) {
    tips.push({
      id: "mgmt", category: "skills", priority: "medium",
      icon: "👥",
      title: `Management ${mgmt} — hire more workers`,
      desc: `Management capacity limits how many workers you can employ across all companies. More workers = more production output. If you have ${companySlots} company slots, you want management of at least ${companySlots * 4}+ to fully staff them.`,
    });
  }

  // Market timing
  tips.push({
    id: "mkt1", category: "market", priority: "high",
    icon: "💰",
    title: "Best production chains: sell processed goods, never raw",
    desc: "Raw materials (grain, iron, oil, lead) have thin margins. Always process them first:\n• grain → bread (~4x price)\n• lead → lightAmmo (~6x price)\n• iron → steel (~5x price)\n• coca → cocaine (~8x price)\nNever sell grain as grain when you can sell it as bread.",
  });

  tips.push({
    id: "mkt2", category: "market", priority: "high",
    icon: "📊",
    title: "When to sell: timing your market exits",
    desc: "Sell when demand is high:\n• After big battles → ammo prices spike\n• End of day (server reset approaches) → food demand rises as players heal\n• Check the order book: if sell orders are thin and buy orders are stacked, prices will rise. Hold 1–2 days max, then liquidate.",
  });

  tips.push({
    id: "mkt3", category: "market", priority: "medium",
    icon: "🔄",
    title: "Arbitrage: buy cheap raw, sell processed",
    desc: "Use the Market tab to spot spread opportunities:\n1. Buy grain at market price\n2. Run your bread company\n3. Sell bread at 4x the grain cost\n\nIf bread sell orders are thin (< 5 listings), you can set a slightly higher price and fill it within hours.",
  });

  // Daily
  const hoursSinceDaily = u.dates?.lastDailyRewardClaimedAt
    ? (Date.now() - new Date(u.dates.lastDailyRewardClaimedAt).getTime()) / 3600000
    : 25;
  if (hoursSinceDaily > 20) {
    tips.push({
      id: "daily", category: "daily", priority: "critical",
      icon: "🎁",
      title: "Claim daily reward — unclaimed = permanently lost",
      desc: "Your daily reward includes XP and sometimes currency or items. Missing a day resets your streak and loses income. Log in every single day even if just to collect it.",
      action: "Claim at warera.io right now"
    });
  }

  if (lv.dailyXpLeft > 0) {
    tips.push({
      id: "xp", category: "daily", priority: "medium",
      icon: "⭐",
      title: `${lv.dailyXpLeft} daily XP left to earn`,
      desc: `Work your companies, trade on the market, complete actions to earn XP. XP = levels = skill points = more company slots and production. Hitting your daily cap every day is the difference between fast and slow growth.`,
    });
  }

  tips.push({
    id: "wealth", category: "market", priority: "low",
    icon: "🏆",
    title: "Track your wealth ranking to benchmark progress",
    desc: `Your wealth rank is ${u.rankings.userWealth ? `#${u.rankings.userWealth.rank.toLocaleString()} (${u.rankings.userWealth.tier})` : "unknown"}. Rising in wealth ranking reflects real economic growth. Focus on growing net worth through company income > market gains > passive regen.`,
  });

  return tips.sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    return order[a.priority] - order[b.priority];
  });
}

export function computeEconomyScore(u: UserLite): number {
  const s = u.skills;
  const entre = Math.min((s.entrepreneurship?.level ?? 0) / 10, 1);
  const prod  = Math.min((s.production?.level ?? 0) / 10, 1);
  const comp  = Math.min((s.companies?.total ?? 0) / 8, 1);
  const mgmt  = Math.min((s.management?.total ?? 0) / 20, 1);
  return Math.round((entre * 40 + prod * 25 + comp * 25 + mgmt * 10));
}
