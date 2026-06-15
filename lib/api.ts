const BASE = "https://api2.warera.io/trpc";

async function trpc<T>(endpoint: string, input?: Record<string, unknown>): Promise<T> {
  const url = input
    ? `${BASE}/${endpoint}?input=${encodeURIComponent(JSON.stringify(input))}`
    : `${BASE}/${endpoint}`;
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`API error ${res.status}: ${endpoint}`);
  const json = await res.json();
  return (json.result?.data ?? json) as T;
}

// The WarEra public API does not expose player avatars in getUserLite.
// We generate a deterministic visual avatar from the username client-side via canvas.
export function generateAvatarDataUrl(username: string, size = 80): string {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const hash = username.split("").reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0);
  const hue = Math.abs(hash) % 360;
  ctx.fillStyle = `hsl(${hue},30%,10%)`;
  ctx.fillRect(0, 0, size, size);
  const gridSize = 5;
  const cellSize = size / gridSize;
  for (let col = 0; col < Math.ceil(gridSize / 2); col++) {
    for (let row = 0; row < gridSize; row++) {
      const cellHash = Math.abs((hash * (row * gridSize + col + 1)) ^ (hash >> (row + col)));
      if (cellHash % 3 !== 0) {
        ctx.fillStyle = `hsl(${(hue + 20) % 360},60%,55%)`;
        ctx.fillRect(col * cellSize, row * cellSize, cellSize - 1, cellSize - 1);
        ctx.fillRect((gridSize - 1 - col) * cellSize, row * cellSize, cellSize - 1, cellSize - 1);
      }
    }
  }
  return canvas.toDataURL();
}

export interface UserLite {
  _id: string;
  username: string;
  country: string;
  isActive: boolean;
  militaryRank: number;
  createdAt: string;
  leveling: {
    level: number;
    totalXp: number;
    dailyXpLeft: number;
    availableSkillPoints: number;
    spentSkillPoints: number;
    totalSkillPoints: number;
    freeReset: number;
  };
  dates: {
    lastConnectionAt: string;
    lastWorkAt: string;
    lastDailyRewardClaimedAt: string;
    lastCompanyJoinedAt: string;
  };
  skills: Record<string, {
    level: number;
    value: number | null;
    weapon: number | string | null;
    equipment: number | string | null;
    overflow: number | string | null;
    total: number;
    totalAfterSoftCap: number | null;
    currentBarValue?: number;
    hourlyBarRegen?: number;
    ammoPercent?: number;
    militaryRankPercent?: number;
    buffsPercent?: number;
    debuffsPercent?: number;
  }>;
  stats: { damagesCount: number };
  rankings: Record<string, { value: number; rank: number; tier: string }>;
}

export interface MarketPrices { [key: string]: number }
export interface Order { _id: string; user: string; itemCode: string; quantity: number; price: number; offerAt: string; type: string; }
export interface TopOrders { buyOrders: Order[]; sellOrders: Order[]; }
export interface SearchResult { userIds: string[]; muIds: string[]; countryIds: string[]; regionIds: string[]; partyIds: string[]; hasData: boolean; }

export async function searchAnything(text: string): Promise<SearchResult> {
  return trpc<SearchResult>("search.searchAnything", { searchText: text });
}
export async function getUserLite(userId: string): Promise<UserLite> {
  return trpc<UserLite>("user.getUserLite", { userId });
}
export async function getMarketPrices(): Promise<MarketPrices> {
  return trpc<MarketPrices>("itemTrading.getPrices");
}
export async function getTopOrders(itemCode: string): Promise<TopOrders> {
  return trpc<TopOrders>("tradingOrder.getTopOrders", { itemCode });
}
