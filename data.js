// LongTail Sentinel — market dataset
// ------------------------------------------------------------
// LIVE SNAPSHOT generated 2026-12-14 11:53 CST from the CoinGecko API
// (/coins/markets, sparkline + 24h change) for all 20 tracked
// assets. Prices, 24h change, volume, market cap, trend and
// volatility are real API values as of the snapshot time.
// volatility index = stdev of hourly log returns in the 7d
// sparkline, scaled by sqrt(24*90), capped at 95.
// liquidityUsd remains a modeled estimate (CoinGecko's markets
// endpoint does not report DEX pool liquidity).
// Data by CoinGecko API. Re-run the connector helper to refresh.
// ------------------------------------------------------------
window.SNAPSHOT_AT = "2026-12-14 11:53 CST";
// ------------------------------------------------------------
window.SAMPLE_TOKENS = [
  // --- Tokenized stocks on Solana (xStocks-style) ---
  { id:"aaplx", symbol:"AAPLx", name:"Apple (Tokenized)", category:"Tokenized Stock", price:340.66, change24h:-0.11558, volume24h:4359522, marketCap:12233335, liquidityUsd:4200000, volatility:12.1, mint:"XsaqnP...AAPL", coingeckoId:"apple-xstock", trend:[346.4316811841,349.5429425514,352.9041271786,351.4751341618,342.0638854644,340.7734454888,340.3034817639] },
  { id:"nvdax", symbol:"NVDAx", name:"NVIDIA (Tokenized)", category:"Tokenized Stock", price:128.12, change24h:-0.09222, volume24h:3200165, marketCap:128070497, liquidityUsd:6100000, volatility:32.1, mint:"Xsc9qv...NVDA", coingeckoId:"nvidia-xstock", trend:[137.5504460876,134.2109220085,128.6955905113,131.4797441574,127.4431297814,128.1921205035,127.2666117234] },
  { id:"tslax", symbol:"TSLAx", name:"Tesla (Tokenized)", category:"Tokenized Stock", price:354.73, change24h:0.77116, volume24h:1131711, marketCap:57651756, liquidityUsd:3800000, volatility:38.3, mint:"XsDoVf...TSLA", coingeckoId:"tesla-xstock", trend:[410.3680871985,368.9851044677,357.4385235492,359.8825420674,345.7161964099,351.0821176595,352.7081127836] },
  { id:"spyx", symbol:"SPYx", name:"S&P 500 ETF (Tokenized)", category:"Tokenized Stock", price:709.41, change24h:0.03889, volume24h:1192043, marketCap:81581695, liquidityUsd:2900000, volatility:10.4, mint:"Xsv9at...SPYX", coingeckoId:"sp500-xstock", trend:[727.0028411882,723.6933964898,720.3879204023,721.2477141087,709.0539791195,709.2953618307,709.0364809795] },
  { id:"mstrx", symbol:"MSTRx", name:"MicroStrategy (Tokenized)", category:"Tokenized Stock", price:61.72, change24h:-1.58906, volume24h:459463, marketCap:80302447, liquidityUsd:860000, volatility:50.8, mint:"XsPcxc...MSTR", coingeckoId:"microstrategy-xstock", trend:[64.8924064261,64.8627593478,65.872682175,67.2629348118,61.4908520084,62.7062504237,61.2261171405] },

  // --- Solana long-tail tokens ---
  { id:"jup", symbol:"JUP", name:"Jupiter", category:"DeFi", price:0.202554, change24h:1.03672, volume24h:38304517, marketCap:672351202, liquidityUsd:28400000, volatility:40.6, mint:"JUPyiw...jup", coingeckoId:"jupiter-exchange-solana", trend:[0.2134502737,0.2017171167,0.1984677913,0.200577658,0.1918161724,0.2036172121,0.2001350816] },
  { id:"pyth", symbol:"PYTH", name:"Pyth Network", category:"Infrastructure", price:0.0424873, change24h:2.77828, volume24h:8483447, marketCap:334585690, liquidityUsd:11200000, volatility:40.0, mint:"HZ1Jov...PYTH", coingeckoId:"pyth-network", trend:[0.0421365703,0.0416241869,0.0408059662,0.0435250058,0.0419379923,0.041333242,0.0414913897] },
  { id:"ray", symbol:"RAY", name:"Raydium", category:"DeFi", price:1.12, change24h:1.65945, volume24h:8984139, marketCap:303420443, liquidityUsd:19800000, volatility:31.9, mint:"4k3Dyj...RAY", coingeckoId:"raydium", trend:[1.2365954258,1.1979462234,1.1801873908,1.1805614788,1.1505304892,1.1094202057,1.1083833137] },
  { id:"jto", symbol:"JTO", name:"Jito", category:"Infrastructure", price:0.1574, change24h:0.41794, volume24h:12465288, marketCap:86932341, liquidityUsd:9400000, volatility:50.4, mint:"jtojtom...JTO", coingeckoId:"jito-governance-token", trend:[0.1602045597,0.160134489,0.1523815085,0.1669817335,0.1582660766,0.1559163737,0.1547227579] },
  { id:"bonk", symbol:"BONK", name:"Bonk", category:"Meme", price:1.9e-06, change24h:0.48366, volume24h:8752273, marketCap:167131502, liquidityUsd:22100000, volatility:32.5, mint:"DezXAZ...BONK", coingeckoId:"bonk", trend:[1.90883e-06,1.9414e-06,1.89144e-06,1.88901e-06,1.88752e-06,1.89169e-06,1.88607e-06] },
  { id:"wif", symbol:"WIF", name:"dogwifhat", category:"Meme", price:0.114607, change24h:1.14648, volume24h:16296376, marketCap:114483951, liquidityUsd:18700000, volatility:39.4, mint:"EKpQGS...WIF", coingeckoId:"dogwifcoin", trend:[0.1284775974,0.1238628016,0.1156462022,0.1203418164,0.1166396137,0.1125398816,0.1134349733] },
  { id:"popcat", symbol:"POPCAT", name:"Popcat", category:"Meme", price:0.02446644, change24h:-1.41151, volume24h:3106311, marketCap:23976585, liquidityUsd:7400000, volatility:43.1, mint:"7GCihg...POP", coingeckoId:"popcat", trend:[0.0240302612,0.024116445,0.0248388149,0.0241046289,0.0247002877,0.0245492852,0.0241836008] },
  { id:"mew", symbol:"MEW", name:"cat in a dogs world", category:"Meme", price:0.00025652, change24h:-0.00448, volume24h:1328703, marketCap:22801545, liquidityUsd:5100000, volatility:33.0, mint:"MEW1gQ...MEW", coingeckoId:"cat-in-a-dogs-world", trend:[0.0002642801,0.0002576414,0.0002575495,0.0002566259,0.0002499085,0.0002536723,0.0002541995] },
  { id:"hnt", symbol:"HNT", name:"Helium", category:"Infrastructure", price:0.182608, change24h:-0.91262, volume24h:1086421, marketCap:37968530, liquidityUsd:3600000, volatility:41.2, mint:"hntyVP...HNT", coingeckoId:"helium", trend:[0.1934172139,0.185873182,0.185474335,0.1855635349,0.1818458821,0.1856829962,0.1817492452] },
  { id:"orca", symbol:"ORCA", name:"Orca", category:"DeFi", price:1.001, change24h:-2.17424, volume24h:7788610, marketCap:60850506, liquidityUsd:2800000, volatility:34.4, mint:"orcaE...ORCA", coingeckoId:"orca", trend:[1.0935603638,1.0663505901,1.0442539234,1.0141838726,1.0176899809,1.0209743074,0.990940781] },
  { id:"render", symbol:"RENDER", name:"Render (Solana)", category:"AI", price:1.066, change24h:0.85353, volume24h:16581536, marketCap:593361641, liquidityUsd:13400000, volatility:31.0, mint:"rndriz...RNDR", coingeckoId:"render-token", trend:[1.0684112912,1.0909823387,1.0697080221,1.1050915366,1.0600997462,1.0615842706,1.0588602778] },
  { id:"drift", symbol:"DRIFT", name:"Drift Protocol", category:"DeFi", price:0.00691883, change24h:-3.79177, volume24h:1576293, marketCap:5079069, liquidityUsd:690000, volatility:53.2, mint:"DriFtup...DRFT", coingeckoId:"drift-protocol", trend:[0.0073559907,0.007639683,0.0076376499,0.0072298473,0.0072039173,0.0070317331,0.0068984933] },
  { id:"kmno", symbol:"KMNO", name:"Kamino", category:"DeFi", price:0.01830681, change24h:-1.25367, volume24h:2396638, marketCap:113690326, liquidityUsd:420000, volatility:28.2, mint:"KMNo3n...KMNO", coingeckoId:"kamino", trend:[0.0192489274,0.0192223895,0.0187245105,0.0187927839,0.018487423,0.0182848294,0.0179617383] },
  { id:"zbcn", symbol:"ZBCN", name:"Zebec Network", category:"Infrastructure", price:0.00020331, change24h:-0.00693, volume24h:17.32, marketCap:0.0, liquidityUsd:980000, volatility:17.0, mint:"ZBCNpu...ZBCN", coingeckoId:"zebec-protocol", trend:[0.0001986136,0.0001975897,0.0001981158,0.0002055339,0.0002019432,0.0002033434,0.0002033072] },
  { id:"ai16z", symbol:"AI16Z", name:"ai16z (ElizaOS)", category:"AI", price:0.00020343, change24h:-1.43459, volume24h:1229.85, marketCap:223736, liquidityUsd:2200000, volatility:63.3, mint:"HeLp6N...AI16", coingeckoId:"ai16z", trend:[0.0002081885,0.0001972653,0.0001972536,0.0001996434,0.0002291546,0.0002080537,0.0002032296] },
];
