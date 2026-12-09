// LongTail Sentinel — bundled sample dataset
// ------------------------------------------------------------
// SAMPLE DATA ONLY — prices are illustrative, not live quotes.
// This lets the prototype run offline with zero setup.
// In live mode, app.js replaces this with CoinGecko API data
// (Solana tokens + tokenized stocks traded on Solana).
// Data model mirrors CoinGecko /coins/markets fields where possible.
// ------------------------------------------------------------
window.SAMPLE_TOKENS = [
  // --- Tokenized stocks on Solana (xStocks-style) ---
  { id:"aaplx", symbol:"AAPLx", name:"Apple (Tokenized)", category:"Tokenized Stock", price:232.40, change24h:1.84, volume24h:1840000, marketCap:92000000, liquidityUsd:4200000, volatility:18, mint:"XsaqnP...AAPL", coingeckoId:"apple-xstock", trend:[228,229,231,230,232,233,232.4] },
  { id:"nvdax", symbol:"NVDAx", name:"NVIDIA (Tokenized)", category:"Tokenized Stock", price:141.20, change24h:4.62, volume24h:3960000, marketCap:148000000, liquidityUsd:6100000, volatility:34, mint:"Xsc9qv...NVDA", coingeckoId:"nvidia-xstock", trend:[133,135,136,138,137,140,141.2] },
  { id:"tslax", symbol:"TSLAx", name:"Tesla (Tokenized)", category:"Tokenized Stock", price:248.90, change24h:-3.15, volume24h:2710000, marketCap:87000000, liquidityUsd:3800000, volatility:41, mint:"XsDoVf...TSLA", coingeckoId:"tesla-xstock", trend:[259,256,254,252,250,251,248.9] },
  { id:"spyx", symbol:"SPYx", name:"S&P 500 ETF (Tokenized)", category:"Tokenized Stock", price:589.30, change24h:0.42, volume24h:980000, marketCap:64000000, liquidityUsd:2900000, volatility:11, mint:"Xsv9at...SPYX", coingeckoId:"sp500-xstock", trend:[586,587,588,587,589,588,589.3] },
  { id:"mstrx", symbol:"MSTRx", name:"MicroStrategy (Tokenized)", category:"Tokenized Stock", price:342.10, change24h:7.91, volume24h:1220000, marketCap:21000000, liquidityUsd:860000, volatility:68, mint:"XsPcxc...MSTR", coingeckoId:"microstrategy-xstock", trend:[315,320,326,330,335,339,342.1] },

  // --- Solana long-tail tokens ---
  { id:"jup", symbol:"JUP", name:"Jupiter", category:"DeFi", price:0.842, change24h:6.34, volume24h:48200000, marketCap:2380000000, liquidityUsd:28400000, volatility:46, mint:"JUPyiw...jup", coingeckoId:"jupiter-exchange-solana", trend:[0.79,0.80,0.81,0.80,0.82,0.83,0.842] },
  { id:"pyth", symbol:"PYTH", name:"Pyth Network", category:"Infrastructure", price:0.214, change24h:2.18, volume24h:18900000, marketCap:1090000000, liquidityUsd:11200000, volatility:38, mint:"HZ1Jov...PYTH", coingeckoId:"pyth-network", trend:[0.208,0.210,0.209,0.212,0.211,0.213,0.214] },
  { id:"ray", symbol:"RAY", name:"Raydium", category:"DeFi", price:2.48, change24h:11.72, volume24h:35400000, marketCap:660000000, liquidityUsd:19800000, volatility:57, mint:"4k3Dyj...RAY", coingeckoId:"raydium", trend:[2.21,2.26,2.31,2.29,2.38,2.44,2.48] },
  { id:"jto", symbol:"JTO", name:"Jito", category:"Infrastructure", price:2.91, change24h:-1.94, volume24h:14100000, marketCap:1040000000, liquidityUsd:9400000, volatility:44, mint:"jtojtom...JTO", coingeckoId:"jito-governance-token", trend:[2.98,2.96,2.97,2.94,2.95,2.92,2.91] },
  { id:"bonk", symbol:"BONK", name:"Bonk", category:"Meme", price:0.0000321, change24h:14.86, volume24h:98200000, marketCap:2120000000, liquidityUsd:22100000, volatility:82, mint:"DezXAZ...BONK", coingeckoId:"bonk", trend:[0.000027,0.000028,0.000029,0.000028,0.000030,0.000031,0.0000321] },
  { id:"wif", symbol:"WIF", name:"dogwifhat", category:"Meme", price:2.64, change24h:-6.42, volume24h:121000000, marketCap:2630000000, liquidityUsd:18700000, volatility:88, mint:"EKpQGS...WIF", coingeckoId:"dogwifcoin", trend:[2.83,2.79,2.76,2.72,2.70,2.67,2.64] },
  { id:"popcat", symbol:"POPCAT", name:"Popcat", category:"Meme", price:0.918, change24h:18.24, volume24h:28600000, marketCap:899000000, liquidityUsd:7400000, volatility:94, mint:"7GCihg...POP", coingeckoId:"popcat", trend:[0.77,0.80,0.82,0.81,0.86,0.89,0.918] },
  { id:"mew", symbol:"MEW", name:"cat in a dogs world", category:"Meme", price:0.00684, change24h:3.27, volume24h:9800000, marketCap:607000000, liquidityUsd:5100000, volatility:71, mint:"MEW1gQ...MEW", coingeckoId:"cat-in-a-dogs-world", trend:[0.0066,0.0067,0.0066,0.0068,0.0067,0.0068,0.00684] },
  { id:"hnt", symbol:"HNT", name:"Helium", category:"Infrastructure", price:4.12, change24h:0.86, volume24h:4200000, marketCap:721000000, liquidityUsd:3600000, volatility:29, mint:"hntyVP...HNT", coingeckoId:"helium", trend:[4.08,4.09,4.10,4.09,4.11,4.11,4.12] },
  { id:"orca", symbol:"ORCA", name:"Orca", category:"DeFi", price:3.87, change24h:8.41, volume24h:6100000, marketCap:228000000, liquidityUsd:2800000, volatility:52, mint:"orcaE...ORCA", coingeckoId:"orca", trend:[3.56,3.61,3.66,3.64,3.74,3.81,3.87] },
  { id:"render", symbol:"RENDER", name:"Render (Solana)", category:"AI", price:7.24, change24h:5.13, volume24h:22100000, marketCap:3750000000, liquidityUsd:13400000, volatility:49, mint:"rndriz...RNDR", coingeckoId:"render-token", trend:[6.88,6.95,7.02,7.00,7.11,7.18,7.24] },
  { id:"drift", symbol:"DRIFT", name:"Drift Protocol", category:"DeFi", price:0.612, change24h:22.48, volume24h:8400000, marketCap:142000000, liquidityUsd:690000, volatility:96, mint:"DriFtup...DRFT", coingeckoId:"drift-protocol", trend:[0.49,0.51,0.54,0.53,0.57,0.59,0.612] },
  { id:"kmno", symbol:"KMNO", name:"Kamino", category:"DeFi", price:0.184, change24h:-2.61, volume24h:2700000, marketCap:61000000, liquidityUsd:420000, volatility:63, mint:"KMNo3n...KMNO", coingeckoId:"kamino", trend:[0.190,0.189,0.188,0.187,0.186,0.185,0.184] },
  { id:"zbcn", symbol:"ZBCN", name:"Zebec Network", category:"Infrastructure", price:0.00392, change24h:9.73, volume24h:5100000, marketCap:348000000, liquidityUsd:980000, volatility:74, mint:"ZBCNpu...ZBCN", coingeckoId:"zebec-protocol", trend:[0.0035,0.0036,0.0037,0.0036,0.0038,0.0039,0.00392] },
  { id:"ai16z", symbol:"AI16Z", name:"ai16z (ElizaOS)", category:"AI", price:0.421, change24h:16.09, volume24h:13700000, marketCap:461000000, liquidityUsd:2200000, volatility:91, mint:"HeLp6N...AI16", coingeckoId:"ai16z", trend:[0.36,0.37,0.39,0.38,0.40,0.41,0.421] },
];
