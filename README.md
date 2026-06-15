# WarEra Command Center

A full-featured player dashboard for [WarEra](https://warera.io), built with Next.js 15, TypeScript, and Tailwind CSS.

## Features

- **Player Search** — find any player by username instantly
- **Overview** — level, rankings, resource bars (health/energy/hunger), all tier badges
- **Combat** — attack breakdown, armor, crit stats, dodge, precision, regen rates
- **Economy** — entrepreneurship/production skills, company slots, management
- **Strategy** — AI-generated personalized tips, combat + economy score
- **Market** — live prices for all 21 items, order book, spread analysis
- **Battles** — live active battles with damage bars and bounty info

## Deploy to Vercel

1. Push this project to a GitHub repo
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Framework: **Next.js** (auto-detected)
4. Click **Deploy** — no environment variables required

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Tech stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS v4
- Lucide icons
- WarEra public API (api2.warera.io/trpc)

## API

Built on the community-documented [WarEra API](https://github.com/majimawrks/warera-api-docs). Uses:
- `search.searchAnything` — resolve username to ID
- `user.getUserLite` — full player profile
- `itemTrading.getPrices` — live market prices
- `tradingOrder.getTopOrders` — order book
- `battle.getBattles` — active battles

---

Community tool · Not affiliated with WarEra
