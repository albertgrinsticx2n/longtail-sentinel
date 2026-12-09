// LongTail Sentinel — configuration
// ------------------------------------------------------------
// NO real API key is embedded in this prototype.
// To go live: paste your own CoinGecko API key below (or inject
// it at deploy time) and set useLiveData to true.
// Get a key at https://www.coingecko.com/en/api/pricing
// Keep keys out of public repos — use env injection in production.
// ------------------------------------------------------------
window.LONGTAIL_CONFIG = {
  // Placeholder only — leave empty for offline sample mode.
  coingeckoApiKey: "",
  // false = bundled sample dataset (runs fully offline)
  // true  = fetch from CoinGecko API via the fetch layer in app.js
  useLiveData: false,
  coingeckoBaseUrl: "https://api.coingecko.com/api/v3",
  // Solana context: tokenized stocks (xStocks-style) + Solana tokens
  chain: "solana",
  // Hackathon deadline (Superteam x CoinGecko Long Tail)
  hackathonDeadlineUtc: "2026-12-15T23:59:00Z",
  // Default risk settings for the position-size calculator
  defaults: {
    capitalUsd: 10000,
    riskPct: 1, // 1% risk rule
    rewardRiskRatio: 2,
  },
};
