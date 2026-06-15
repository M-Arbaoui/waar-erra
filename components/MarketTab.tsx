"use client";
import { useState, useEffect, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { getMarketPrices, getTopOrders } from "@/lib/api";
import type { MarketPrices, TopOrders } from "@/lib/api";

const ITEMS: Record<string, { label: string; cat: string; chain?: string }> = {
  grain:      { label: "Grain",       cat: "raw",         chain: "→ bread" },
  iron:       { label: "Iron",        cat: "raw",         chain: "→ steel" },
  oil:        { label: "Oil",         cat: "raw",         chain: "→ petroleum" },
  limestone:  { label: "Limestone",   cat: "raw",         chain: "→ concrete" },
  lead:       { label: "Lead",        cat: "raw",         chain: "→ light ammo" },
  fish:       { label: "Fish",        cat: "raw",         chain: "→ cooked fish" },
  livestock:  { label: "Livestock",   cat: "raw",         chain: "→ steak" },
  coca:       { label: "Coca",        cat: "raw",         chain: "→ cocaine" },
  bread:      { label: "Bread",       cat: "food" },
  steak:      { label: "Steak",       cat: "food" },
  cookedFish: { label: "Cooked Fish", cat: "food" },
  steel:      { label: "Steel",       cat: "industrial" },
  concrete:   { label: "Concrete",    cat: "industrial" },
  scraps:     { label: "Scraps",      cat: "industrial" },
  petroleum:  { label: "Petroleum",   cat: "fuel" },
  lightAmmo:  { label: "Light Ammo",  cat: "ammo" },
  ammo:       { label: "Ammo",        cat: "ammo" },
  heavyAmmo:  { label: "Heavy Ammo",  cat: "ammo" },
  case1:      { label: "Case I",      cat: "premium" },
  case2:      { label: "Case II",     cat: "premium" },
  cocain:     { label: "Cocaine",     cat: "premium" },
};

const CATS = ["all", "raw", "food", "ammo", "industrial", "fuel", "premium"];
const CAT_COLORS: Record<string, string> = {
  raw: "var(--muted)", food: "var(--accent)", ammo: "var(--red)",
  industrial: "var(--blue)", fuel: "var(--orange)", premium: "var(--purple)",
};

export default function MarketTab() {
  const [prices, setPrices] = useState<MarketPrices | null>(null);
  const [orders, setOrders] = useState<TopOrders | null>(null);
  const [item, setItem] = useState("grain");
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [cat, setCat] = useState("all");
  const [updated, setUpdated] = useState<Date | null>(null);

  const loadPrices = useCallback(async () => {
    setLoading(true);
    try { setPrices(await getMarketPrices()); setUpdated(new Date()); } finally { setLoading(false); }
  }, []);

  const loadOrders = useCallback(async (code: string) => {
    setOrdersLoading(true);
    try { setOrders(await getTopOrders(code)); } finally { setOrdersLoading(false); }
  }, []);

  useEffect(() => { loadPrices(); }, [loadPrices]);
  useEffect(() => { loadOrders(item); }, [item, loadOrders]);

  const filtered = prices
    ? Object.entries(prices)
        .filter(([k]) => cat === "all" || ITEMS[k]?.cat === cat)
        .sort((a, b) => b[1] - a[1])
    : [];

  const spread = (() => {
    if (!orders?.buyOrders.length || !orders?.sellOrders.length) return null;
    const buy = Math.max(...orders.buyOrders.map(o => o.price));
    const sell = Math.min(...orders.sellOrders.map(o => o.price));
    return { buy, sell, pct: ((sell - buy) / buy) * 100 };
  })();

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold text-sm">Live Market</div>
          {updated && <div className="text-[10px] mt-0.5" style={{ color: "var(--muted)" }}>Updated {updated.toLocaleTimeString()}</div>}
        </div>
        <button onClick={loadPrices} disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
          style={{ background: "var(--bg2)", border: "1px solid var(--border)", color: "var(--muted)" }}>
          <RefreshCw size={11} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Cat filter */}
      <div className="flex gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
        {CATS.map(c => {
          const active = cat === c;
          const color = CAT_COLORS[c] ?? "var(--muted)";
          return (
            <button key={c} onClick={() => setCat(c)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize flex-shrink-0 transition-all"
              style={{
                background: active ? `${color}18` : "var(--bg2)",
                border: `1px solid ${active ? `${color}40` : "var(--border)"}`,
                color: active ? color : "var(--muted)",
              }}>
              {c}
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        {/* Price grid */}
        <div className="lg:col-span-3 card p-4">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="skeleton h-16 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filtered.map(([key, price]) => {
                const meta = ITEMS[key];
                const color = meta ? CAT_COLORS[meta.cat] ?? "var(--muted)" : "var(--muted)";
                const isSelected = key === item;
                return (
                  <button key={key} onClick={() => setItem(key)}
                    className="p-3 rounded-xl text-left transition-all"
                    style={{
                      background: isSelected ? `${color}12` : "var(--bg3)",
                      border: `1px solid ${isSelected ? `${color}40` : "var(--border)"}`,
                    }}>
                    <div className="text-[10px] mb-1 font-medium" style={{ color: "var(--muted)" }}>
                      {meta?.label ?? key}
                    </div>
                    <div className="text-sm font-bold" style={{ color }}>{price.toFixed(4)}</div>
                    {meta?.chain && (
                      <div className="text-[9px] mt-0.5" style={{ color: "var(--muted2)" }}>{meta.chain}</div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Order book */}
        <div className="lg:col-span-2 card p-4 flex flex-col gap-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold">{ITEMS[item]?.label ?? item}</div>
              <div className="text-[10px]" style={{ color: "var(--muted)" }}>Order book</div>
            </div>
            {prices && (
              <div className="text-right">
                <div className="text-base font-bold" style={{ color: "var(--accent)" }}>
                  {(prices[item] ?? 0).toFixed(4)}
                </div>
                <div className="text-[10px]" style={{ color: "var(--muted)" }}>market</div>
              </div>
            )}
          </div>

          {ordersLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-6" />)}
            </div>
          ) : orders && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[10px] font-semibold mb-2" style={{ color: "var(--accent)" }}>▲ Buy</div>
                <div className="flex flex-col gap-1.5">
                  {orders.buyOrders.slice(0, 7).map(o => (
                    <div key={o._id} className="flex justify-between text-[11px]">
                      <span style={{ color: "var(--muted)" }}>{o.quantity.toLocaleString()}</span>
                      <span className="font-semibold" style={{ color: "var(--accent)" }}>{o.price.toFixed(4)}</span>
                    </div>
                  ))}
                  {!orders.buyOrders.length && <div className="text-[10px]" style={{ color: "var(--muted2)" }}>None</div>}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold mb-2" style={{ color: "var(--red)" }}>▼ Sell</div>
                <div className="flex flex-col gap-1.5">
                  {orders.sellOrders.slice(0, 7).map(o => (
                    <div key={o._id} className="flex justify-between text-[11px]">
                      <span style={{ color: "var(--muted)" }}>{o.quantity.toLocaleString()}</span>
                      <span className="font-semibold" style={{ color: "var(--red)" }}>{o.price.toFixed(4)}</span>
                    </div>
                  ))}
                  {!orders.sellOrders.length && <div className="text-[10px]" style={{ color: "var(--muted2)" }}>None</div>}
                </div>
              </div>
            </div>
          )}

          {/* Spread */}
          {spread && (
            <div className="p-3 rounded-xl" style={{ background: "var(--bg3)" }}>
              <div className="text-[10px] font-semibold mb-2" style={{ color: "var(--muted)" }}>SPREAD</div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div>
                  <div style={{ color: "var(--muted2)" }}>Buy</div>
                  <div className="font-bold" style={{ color: "var(--accent)" }}>{spread.buy.toFixed(4)}</div>
                </div>
                <div>
                  <div style={{ color: "var(--muted2)" }}>Sell</div>
                  <div className="font-bold" style={{ color: "var(--red)" }}>{spread.sell.toFixed(4)}</div>
                </div>
                <div>
                  <div style={{ color: "var(--muted2)" }}>Gap</div>
                  <div className="font-bold" style={{ color: spread.pct > 5 ? "var(--gold)" : "var(--muted)" }}>
                    {spread.pct > 0 ? `+${spread.pct.toFixed(1)}%` : `${spread.pct.toFixed(1)}%`}
                  </div>
                </div>
              </div>
              {spread.pct > 5 && (
                <div className="mt-2 text-[10px] font-medium" style={{ color: "var(--gold)" }}>
                  💰 Good arbitrage opportunity
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
