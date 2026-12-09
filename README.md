# LongTail Sentinel

**Solana long-tail token & tokenized-stock screener with an AI monitoring agent, risk-based position sizing, and paper trading.**

Superteam × CoinGecko **Long Tail** hackathon prototype · Track: **AI agents + Trading / financial markets** · Deadline: **Tuesday, 2026-12-15 23:59 UTC** · Submit on **Superteam Earn**

> Data by CoinGecko API. Paper trading only — not financial advice, no real orders are placed.

---

## The problem

Solana's long tail is where the opportunity and the traps both live:

- Hundreds of small-cap tokens plus a fast-growing set of **tokenized stocks** (AAPLx, NVDAx, TSLAx, SPYx…) now trade on Solana 24/7.
- Retail traders drown in raw lists: a token can be +20% and still be untradeable because liquidity is $400k and your buy *is* the exit liquidity.
- Most screeners show price and % change only. They don't answer the questions that matter: *Is this liquid enough to enter and exit? Is momentum real or a thin-book spike? How much can I buy without risking more than 1% of my capital?*

**LongTail Sentinel** answers those three questions on one trading-desk screen, with an agent that watches the tail so you don't have to stare at it.

## What it does

| Feature | What you get |
|---|---|
| **Screener** | 20 Solana assets (tokenized stocks, DeFi, meme, infrastructure, AI) with price, 24h change, volume, sparklines, search / category / risk filters, and sortable columns. |
| **Sentinel Score (0–100)** | Transparent composite: 40% momentum + 35% liquidity + 25% safety (inverse volatility). Every score is explainable — click a token and the agent shows its reasoning. |
| **🤖 Sentinel Agent** | Rule-based monitoring agent that scans continuously and raises auditable alerts: momentum breakouts, thin-liquidity traps, volatility spikes, tokenized-stock moves, score upgrades, fading momentum. Each alert states *why* it fired. |
| **Watchlist** | Star tokens to focus the desk; persisted locally. |
| **Position-size calculator** | The **1% risk rule**: enter capital, risk %, entry and stop → get exact units, position value, target at your R-multiple, and worst-case loss. Position shrinks automatically as stops widen. |
| **Paper-trade log** | Rehearse trades at current prices with live mark-to-market P&L before any real capital is at risk. Open/close positions; everything persists locally. |
| **Market tick simulator** | One click simulates a market move in sample mode so judges can see the agent react in real time. |

## How it uses CoinGecko API + Solana

**CoinGecko API** is the data backbone (attribution **“Data by CoinGecko API”** is shown on every data screen, per hackathon rules):

- Live mode calls `GET /coins/markets?vs_currency=usd&ids=…&sparkline=true&price_change_percentage=24h` for the Solana asset universe and merges `current_price`, `price_change_percentage_24h`, `total_volume`, `market_cap`, and 7-day sparklines into the screener, scoring engine, and agent.
- The fetch layer lives in `app.js` (`fetchCoinGeckoMarkets` / `loadTokens`). If the live call fails, the app falls back gracefully to the bundled sample dataset instead of breaking.
- **No real API key is embedded.** `config.js` holds an empty placeholder. Add your own key and flip `useLiveData: true` to go live (see *Run it* below). In production, inject the key server-side — never commit it.

**Solana context** is first-class, not a logo:

- The universe is Solana-native: tokenized stocks traded on Solana (xStocks-style tickers such as AAPLx / NVDAx / SPYx) alongside Solana long-tail tokens (JUP, RAY, BONK, PYTH, DRIFT, AI16Z…), each with its Solana mint reference.
- The agent has a dedicated `TOKENIZED_STOCK_MOVE` rule that flags a Solana-specific nuance: tokenized stocks trade 24/7 while the underlying equities are session-bound, so overnight moves need different interpretation.
- Liquidity scoring is tuned for Solana DEX reality: long-tail pools can look exciting on % change while being too thin to exit — Sentinel penalises that explicitly.

## Architecture

Static web app, **zero build step** — open it anywhere:

```
longtail-sentinel/
├── index.html   # Trading-desk UI: screener, agent panel, calculator, paper log
├── styles.css   # Dark desk theme, responsive grid
├── config.js    # CoinGecko key placeholder, live/sample toggle, deadline, defaults
├── data.js      # Bundled sample dataset (20 Solana assets, CoinGecko-shaped)
├── app.js       # Scoring engine, CoinGecko fetch layer, agent rules, paper trading
└── README.md    # This file
```

**Scoring (transparent by design):**

- `liquidityScore` — log-scaled pool liquidity (70%) + 24h turnover vs market cap (30%)
- `momentumScore` — 24h change + turnover boost, centred at 50
- `safety` — inverse volatility, penalised further when liquidity is thin
- `sentinelScore = 0.40·momentum + 0.35·liquidity + 0.25·safety`
- Risk label (Low / Medium / High / Extreme) derived from volatility + liquidity

**Agent rules:** `MOMENTUM_BREAKOUT`, `LIQUIDITY_WATCH`, `VOLATILITY_ALERT`, `TOKENIZED_STOCK_MOVE`, `SCORE_UPGRADE`, `MOMENTUM_FADE`. Deterministic and auditable in this prototype; the roadmap swaps the reasoning text for an LLM summariser over the same rule outputs (rules decide, LLM explains — never the reverse for risk calls).

**State:** watchlist and paper trades persist in `localStorage`. No backend, no accounts, no funds.

## Run it

**Offline sample mode (default, 10 seconds):**

```bash
cd longtail-sentinel
python3 -m http.server 8000
# open http://localhost:8000
```

Or simply double-click `index.html` — it also works from `file://`.

**Live CoinGecko mode:**

1. Get a CoinGecko API key: <https://www.coingecko.com/en/api/pricing> (free Demo tier is enough to start).
2. In `config.js`, set `coingeckoApiKey: "YOUR_KEY"` and `useLiveData: true`.
3. Reload. The header badge switches to **“Live · CoinGecko API”**. Keep **“Data by CoinGecko API”** attribution visible (already in the UI).
4. ⚠️ Do not commit a real key to a public repo. For the public GitHub submission, ship the placeholder and demo live mode from a local/private build, or proxy the key server-side.

**Try the demo flow:** sort by Sentinel Score → click POPCAT or DRIFT → read the agent's caution → run the calculator with a −8% stop → paper-buy → hit **Simulate market tick** → watch P&L and alerts update.

## Demo video script outline (3 minutes)

| Time | Scene | Narration beats |
|---|---|---|
| 0:00–0:25 | Problem hook | “Solana's long tail: +20% tokens you can't actually exit, and tokenized stocks trading while Wall Street sleeps. Price lists don't tell you if a trade is safe to size.” Show a thin-liquidity token. |
| 0:25–0:55 | Screener tour | Sort by Sentinel Score, filter Tokenized Stocks, search NVDAx. Point out liquidity/momentum scores and sparklines. “Data by CoinGecko API.” |
| 0:55–1:35 | Agent in action | Click a breakout token; read agent reasoning + thin-liquidity caution. Hit **Simulate market tick**; new alerts fire live with reasons. |
| 1:35–2:15 | Risk sizing | Calculator: $10,000 capital, 1% risk, −8% stop → exact units and worst-case loss. “The position sizes itself to your risk, not your hope.” |
| 2:15–2:45 | Paper trade | Paper-buy from the calculator, tick the market, show mark-to-market P&L, close the trade. |
| 2:45–3:00 | Close | Recap: CoinGecko data + Solana long tail + auditable agent + disciplined sizing. Roadmap line (live alerts, wallet watchlists, LLM summaries). CTA + repo link. |

Recording tips: 1080p screen capture, dark UI reads well; rehearse the tick moment — it's the “wow” beat; keep the CoinGecko attribution visible in frame.

## Submission checklist (Superteam Earn)

- [ ] **GitHub repo** — create a public repo, push this folder (placeholder key only), add screenshots/GIF to the repo README, verify a fresh clone runs with `python3 -m http.server`.
- [ ] **Live demo link** (recommended) — deploy the static folder (e.g. GitHub Pages / Vercel / Netlify) in sample mode so judges can click without setup.
- [ ] **Demo video** — record the 3-minute script above, upload (YouTube/Loom), paste the link into the submission.
- [ ] **Pitch / submission form** — problem, solution, how CoinGecko API is used (with attribution), Solana angle, track selection (AI agents + Trading), links to repo + demo + video, team info.
- [ ] **Attribution check** — “Data by CoinGecko API” visible on data screens (header strip, screener, alerts, detail panel). ✔ already in UI.
- [ ] **Deadline** — submit before **Tue 2026-12-15 23:59 UTC**; don't leave the upload to the last hour.

## Open items needing the user (project owner)

These need a human account holder — the prototype deliberately does **not** do them:

1. **Superteam account** — create/verify the Superteam Earn account that will submit, and confirm eligibility (age/region) for the hackathon.
2. **CoinGecko API key** — create a CoinGecko account and generate a Demo/paid API key; decide whether the public demo runs sample mode only, or live mode via a server-side proxy (never paste the key into a public repo).
3. **Solana wallet** — a Solana wallet address for any prize payout (USDC) and, if the submission asks for on-chain identity, for linking the project.
4. **Approvals before anything external** — approve the exact GitHub repo (public), the final demo video cut, and the final pitch text before submission. No account creation, submission, or spending has been done for this prototype.

## Roadmap (post-hackathon)

- Live CoinGecko streaming + websocket ticks; per-user watchlists synced to a Solana wallet (sign-in with Solana).
- Agent v2: LLM-written daily briefings over rule outputs; Telegram/Discord alert delivery; backtest mode over CoinGecko historical data.
- Jupiter swap deep-links from the calculator (“size it, then route it”) — execution stays user-signed, Sentinel never custodies funds.
- Tokenized-stock calendar awareness: flag moves that occur while the underlying equity market is closed.

## Disclaimer

Educational prototype. Scores and alerts are heuristics, not financial advice. Sample prices are illustrative. Always verify liquidity and contract addresses before trading real assets.
