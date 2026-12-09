// LongTail Sentinel — app logic
// Fetch layer is CoinGecko-ready; default is offline sample mode.
// Data by CoinGecko API (attribution shown in UI on data screens).
(function () {
  "use strict";
  const CFG = window.LONGTAIL_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const fmtUSD = (n, d = 2) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtCompact = (n) => "$" + Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  const fmtPrice = (p) => p >= 1 ? fmtUSD(p, 2) : p >= 0.01 ? fmtUSD(p, 4) : "$" + Number(p).toPrecision(3);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const nowTime = () => new Date().toISOString().slice(11, 19) + " UTC";

  // ---------- Scoring (transparent heuristics) ----------
  function scoreToken(t) {
    const volRatio = t.volume24h / Math.max(t.marketCap, 1); // turnover
    const liqUsdScore = clamp((Math.log10(Math.max(t.liquidityUsd, 1)) - 5) * 38, 0, 100); // ~$400k→~24, $4M→~61, $28M→~93
    const liquidityScore = Math.round(clamp(liqUsdScore * 0.7 + clamp(volRatio * 220, 0, 100) * 0.3, 0, 100));
    const momentumScore = Math.round(clamp(50 + t.change24h * 2.1 + clamp(volRatio * 90, 0, 22), 0, 100));
    const safety = clamp(100 - t.volatility * 0.72 - (liquidityScore < 40 ? 14 : 0), 0, 100);
    const sentinelScore = Math.round(momentumScore * 0.4 + liquidityScore * 0.35 + safety * 0.25);
    const risk = t.volatility >= 85 || liquidityScore < 22 ? "Extreme" : t.volatility >= 60 || (liquidityScore < 35 && t.volatility >= 35) ? "High" : t.volatility >= 35 || liquidityScore < 40 ? "Medium" : "Low";
    return { ...t, liquidityScore, momentumScore, sentinelScore, safety: Math.round(safety), risk, volRatio };
  }

  // ---------- CoinGecko fetch layer (live-ready) ----------
  // Live mode: GET /coins/markets?vs_currency=usd&ids=... (Solana assets).
  // Attribution "Data by CoinGecko API" must stay visible on data screens.
  async function fetchCoinGeckoMarkets(ids) {
    if (!CFG.coingeckoApiKey) throw new Error("No CoinGecko API key configured — staying in sample mode.");
    const url = `${CFG.coingeckoBaseUrl}/coins/markets?vs_currency=usd&ids=${encodeURIComponent(ids.join(","))}&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h`;
    const res = await fetch(url, { headers: { "x-cg-demo-api-key": CFG.coingeckoApiKey } });
    if (!res.ok) throw new Error(`CoinGecko API ${res.status}`);
    return res.json();
  }
  async function loadTokens() {
    if (CFG.useLiveData && CFG.coingeckoApiKey) {
      try {
        const ids = (window.SAMPLE_TOKENS || []).map((t) => t.coingeckoId).filter(Boolean);
        const live = await fetchCoinGeckoMarkets(ids);
        const byId = Object.fromEntries(live.map((c) => [c.id, c]));
        const merged = (window.SAMPLE_TOKENS || []).map((t) => {
          const c = byId[t.coingeckoId];
          if (!c) return t;
          return { ...t, price: c.current_price ?? t.price, change24h: c.price_change_percentage_24h ?? t.change24h, volume24h: c.total_volume ?? t.volume24h, marketCap: c.market_cap ?? t.marketCap, trend: (c.sparkline_in_7d && c.sparkline_in_7d.price ? c.sparkline_in_7d.price.slice(-7) : t.trend) };
        });
        $("#dataModeBadge").textContent = "Live · CoinGecko API";
        return merged;
      } catch (e) {
        console.warn("[Sentinel] Live fetch failed, falling back to sample:", e.message);
      }
    }
    $("#dataModeBadge").textContent = window.SNAPSHOT_AT ? `Live snapshot · ${window.SNAPSHOT_AT}` : "Sample mode · offline";
    return (window.SAMPLE_TOKENS || []).slice();
  }

  // ---------- State ----------
  let tokens = [];
  let selectedId = null;
  let sortKey = "sentinelScore", sortDir = -1;
  let watchlist = new Set(JSON.parse(localStorage.getItem("sentinel_watchlist") || "[]"));
  let paper = JSON.parse(localStorage.getItem("sentinel_paper") || "[]");
  let alerts = [];

  const saveWatch = () => localStorage.setItem("sentinel_watchlist", JSON.stringify([...watchlist]));
  const savePaper = () => localStorage.setItem("sentinel_paper", JSON.stringify(paper));
  const byId = (id) => tokens.find((t) => t.id === id);

  // ---------- Agent rules ----------
  function runAgent() {
    const out = [];
    for (const t of tokens) {
      if (t.change24h >= 12 && t.momentumScore >= 72)
        out.push({ sev: "good", title: `🚀 Momentum breakout — ${t.symbol} +${t.change24h.toFixed(1)}%`, body: `Momentum score ${t.momentumScore}/100 with ${fmtCompact(t.volume24h)} 24h volume. Liquidity score ${t.liquidityScore}/100 ${t.liquidityScore >= 45 ? "can absorb a starter position" : "is thin — size down or wait"}. Sentinel score ${t.sentinelScore}.`, rule: "MOMENTUM_BREAKOUT", sym: t.symbol });
      if (t.liquidityScore < 35)
        out.push({ sev: "risk", title: `⚠️ Thin-liquidity trap — ${t.symbol}`, body: `Only ${fmtCompact(t.liquidityUsd)} estimated liquidity (score ${t.liquidityScore}/100). A market buy can move price against you; use limit orders, smaller size, or skip. Risk: ${t.risk}.`, rule: "LIQUIDITY_WATCH", sym: t.symbol });
      if (t.volatility >= 85)
        out.push({ sev: "warn", title: `🌊 Volatility spike — ${t.symbol} (vol ${t.volatility})`, body: `Extreme volatility. If you trade it, the 1% rule keeps loss bounded: position size shrinks automatically as your stop widens. Never widen the stop after entry.`, rule: "VOLATILITY_ALERT", sym: t.symbol });
      if (t.category === "Tokenized Stock" && Math.abs(t.change24h) >= 3)
        out.push({ sev: t.change24h > 0 ? "good" : "warn", title: `🏦 Tokenized-stock move — ${t.symbol} ${t.change24h > 0 ? "+" : ""}${t.change24h.toFixed(1)}%`, body: `${t.name} trading on Solana moved ${Math.abs(t.change24h).toFixed(1)}% in 24h on ${fmtCompact(t.volume24h)} volume. Compare with the underlying equity session before chasing — tokenized stocks trade 24/7, equities don't.`, rule: "TOKENIZED_STOCK_MOVE", sym: t.symbol });
      if (t.sentinelScore >= 65 && t.change24h >= 0)
        out.push({ sev: "good", title: `✅ Sentinel upgrade — ${t.symbol} scores ${t.sentinelScore}/100`, body: `Balanced profile: momentum ${t.momentumScore}, liquidity ${t.liquidityScore}, safety ${t.safety}. Candidate for watchlist / paper-trade rehearsal before any real capital.`, rule: "SCORE_UPGRADE", sym: t.symbol });
      if (t.change24h <= -5 && t.momentumScore < 42)
        out.push({ sev: "warn", title: `📉 Momentum fading — ${t.symbol} ${t.change24h.toFixed(1)}%`, body: `Downtrend with weakening momentum (${t.momentumScore}/100). Agent suggests: no averaging down; wait for a base or a fresh breakout signal.`, rule: "MOMENTUM_FADE", sym: t.symbol });
    }
    // Dedupe by rule+symbol, newest first, cap feed
    const seen = new Set();
    alerts = out.filter((a) => { const k = a.rule + a.sym; if (seen.has(k)) return false; seen.add(k); return true; })
      .map((a) => ({ ...a, at: nowTime() })).slice(0, 14);
    if (!alerts.length) alerts = [{ sev: "good", title: "🟢 All quiet", body: "No rule triggered. Agent keeps scanning momentum, liquidity and volatility across the Solana long tail.", rule: "HEARTBEAT", sym: "—", at: nowTime() }];
    renderAlerts();
  }

  // ---------- Rendering ----------
  function sparkSVG(trend) {
    if (!trend || trend.length < 2) return "";
    const min = Math.min(...trend), max = Math.max(...trend), rng = max - min || 1;
    const pts = trend.map((v, i) => `${(i / (trend.length - 1)) * 56},${18 - ((v - min) / rng) * 16}`).join(" ");
    const up = trend[trend.length - 1] >= trend[0];
    return `<svg class="spark" width="58" height="20" viewBox="0 0 58 20"><polyline fill="none" stroke="${up ? "#34d399" : "#fb7185"}" stroke-width="1.6" points="${pts}"/></svg>`;
  }
  function scoreCell(v) { return `<span class="score">${v}<span class="bar"><i style="width:${v}%"></i></span></span>`; }

  function filtered() {
    const q = $("#searchInput").value.trim().toLowerCase();
    const cat = $("#categoryFilter").value, risk = $("#riskFilter").value, watchOnly = $("#watchOnly").checked;
    let rows = tokens.filter((t) =>
      (!q || t.symbol.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)) &&
      (cat === "all" || t.category === cat) &&
      (risk === "all" || t.risk === risk) &&
      (!watchOnly || watchlist.has(t.id)));
    rows.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      return (typeof av === "string" ? av.localeCompare(bv) : av - bv) * sortDir;
    });
    return rows;
  }

  function renderTable() {
    const rows = filtered();
    $("#emptyState").hidden = rows.length > 0;
    $("#tokenBody").innerHTML = rows.map((t) => `
      <tr data-id="${t.id}" class="${t.id === selectedId ? "selected" : ""}">
        <td><span class="token-name">${t.symbol}</span><span class="cat">${t.category}</span><div class="token-sub">${t.name} · ${t.mint}</div></td>
        <td class="num">${fmtPrice(t.price)}</td>
        <td class="num ${t.change24h >= 0 ? "pos" : "neg"}">${t.change24h >= 0 ? "+" : ""}${t.change24h.toFixed(2)}%</td>
        <td class="num">${fmtCompact(t.volume24h)}</td>
        <td>${scoreCell(t.liquidityScore)}</td>
        <td>${scoreCell(t.momentumScore)}</td>
        <td><strong class="num" style="color:var(--accent)">${t.sentinelScore}</strong></td>
        <td><span class="risk ${t.risk}">${t.risk}</span></td>
        <td>${sparkSVG(t.trend)}</td>
        <td><button class="star ${watchlist.has(t.id) ? "on" : ""}" data-watch="${t.id}" title="Toggle watchlist" aria-label="Watch ${t.symbol}">★</button></td>
        <td><button class="btn small" data-paper="${t.id}">Paper buy</button></td>
      </tr>`).join("");
    $("#statScanned").textContent = tokens.length;
    $("#statWatch").textContent = watchlist.size;
  }

  function renderAlerts() {
    $("#statAlerts").textContent = alerts.length;
    $("#agentStatus").textContent = `Monitoring ${tokens.length} Solana assets · ${alerts.length} active alert${alerts.length === 1 ? "" : "s"} · last scan ${nowTime()}`;
    $("#alertFeed").innerHTML = alerts.map((a) => `
      <article class="alert ${a.sev}"><h3>${a.title}</h3><p>${a.body}</p><div class="meta">Rule: ${a.rule} · ${a.at} · Data by CoinGecko API</div></article>`).join("");
  }

  function agentReasoning(t) {
    const bits = [];
    bits.push(t.momentumScore >= 70 ? `strong momentum (${t.momentumScore}/100, ${t.change24h >= 0 ? "+" : ""}${t.change24h.toFixed(1)}% 24h)` : t.momentumScore >= 50 ? `neutral momentum (${t.momentumScore}/100)` : `weak momentum (${t.momentumScore}/100)`);
    bits.push(t.liquidityScore >= 55 ? `healthy liquidity (${fmtCompact(t.liquidityUsd)}, score ${t.liquidityScore})` : t.liquidityScore >= 35 ? `moderate liquidity (score ${t.liquidityScore}) — use limits` : `thin liquidity (score ${t.liquidityScore}) — slippage risk`);
    bits.push(t.volatility >= 80 ? `extreme volatility (${t.volatility}) — size small, stop wide-but-fixed` : `volatility ${t.volatility}`);
    if (t.category === "Tokenized Stock") bits.push("tokenized stock on Solana — trades 24/7 while the underlying equity is session-bound");
    return bits.join("; ") + ".";
  }

  function renderDetail() {
    const t = byId(selectedId);
    if (!t) return;
    $("#detailBadge").textContent = `${t.symbol} · ${t.category}`;
    const calc = computeCalc();
    $("#detailBody").innerHTML = `
      <div class="detail-grid">
        <div class="kv"><span>Price</span><strong>${fmtPrice(t.price)}</strong></div>
        <div class="kv"><span>24h change</span><strong class="${t.change24h >= 0 ? "pos" : "neg"}">${t.change24h >= 0 ? "+" : ""}${t.change24h.toFixed(2)}%</strong></div>
        <div class="kv"><span>Sentinel score</span><strong>${t.sentinelScore}/100</strong></div>
        <div class="kv"><span>Risk</span><strong>${t.risk}</strong></div>
        <div class="kv"><span>Liquidity</span><strong>${fmtCompact(t.liquidityUsd)} · ${t.liquidityScore}/100</strong></div>
        <div class="kv"><span>Momentum</span><strong>${t.momentumScore}/100</strong></div>
        <div class="kv"><span>Market cap</span><strong>${fmtCompact(t.marketCap)}</strong></div>
        <div class="kv"><span>Mint (Solana)</span><strong style="font-size:12px">${t.mint}</strong></div>
      </div>
      <div class="reason"><strong>🤖 Agent reasoning:</strong> ${agentReasoning(t)}</div>
      ${t.liquidityScore < 35 ? `<div class="reason warnbox"><strong>⚠️ Agent caution:</strong> liquidity is thin. A ${calc ? fmtUSD(calc.positionUsd, 0) : "large"} position could slip. Consider a limit order and a smaller rehearsal size in paper mode first.</div>` : ""}
      <p class="muted">Score = 40% momentum + 35% liquidity + 25% safety (inverse volatility). Data by CoinGecko API${CFG.useLiveData ? " (live)" : " (live snapshot)"}.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn primary" id="detailPaperBtn">Paper buy ${t.symbol}</button>
        <button class="btn" id="detailWatchBtn">${watchlist.has(t.id) ? "★ Watching" : "☆ Add to watchlist"}</button>
      </div>`;
    $("#detailPaperBtn").onclick = () => paperBuy(t.id);
    $("#detailWatchBtn").onclick = () => { toggleWatch(t.id); };
  }

  // ---------- Calculator ----------
  function computeCalc() {
    const f = $("#calcForm");
    const capital = parseFloat(f.capital.value), riskPct = parseFloat(f.riskPct.value);
    const entry = parseFloat(f.entry.value), stop = parseFloat(f.stop.value), rr = parseFloat(f.rr.value) || 2, side = f.side.value;
    if (![capital, riskPct, entry, stop].every((v) => isFinite(v) && v > 0) || entry === stop) return null;
    const riskUsd = capital * (riskPct / 100);
    const perUnit = Math.abs(entry - stop);
    const units = riskUsd / perUnit;
    const positionUsd = units * entry;
    const target = side === "long" ? entry + perUnit * rr : entry - perUnit * rr;
    const stopPct = (perUnit / entry) * 100;
    return { capital, riskPct, entry, stop, rr, side, riskUsd, perUnit, units, positionUsd, target, stopPct, capped: positionUsd > capital };
  }
  function renderCalc() {
    const c = computeCalc();
    if (!c) { $("#calcOut").innerHTML = `<p class="muted">Enter capital, risk %, entry and stop (entry ≠ stop). Tip: select a token to auto-fill entry.</p>`; return; }
    $("#calcOut").innerHTML = `
      <div class="big">${fmtUSD(Math.min(c.positionUsd, c.capital), 2)}</div>
      <p style="margin:6px 0">Buy <strong class="num">${c.units.toLocaleString("en-US", { maximumFractionDigits: 4 })}</strong> units @ ${fmtPrice(c.entry)} · stop ${fmtPrice(c.stop)} (${c.stopPct.toFixed(1)}% away) · target ${fmtPrice(c.target)} (${c.rr}R)</p>
      <p class="muted">If stopped out you lose <strong>${fmtUSD(c.riskUsd)}</strong> (${c.riskPct}% of capital) — the 1% rule. If target hits you make ~${fmtUSD(c.riskUsd * c.rr)}.${c.capped ? " ⚠️ Raw size exceeds capital (no leverage assumed) — capped at capital; widen stop or reduce risk %." : ""} Position = ${((Math.min(c.positionUsd, c.capital) / c.capital) * 100).toFixed(1)}% of capital.</p>`;
  }

  // ---------- Paper trading ----------
  function paperBuy(id, opts) {
    const t = byId(id); if (!t) return;
    const c = computeCalc();
    const sizeUsd = opts && opts.sizeUsd ? opts.sizeUsd : c && Math.abs(c.entry - t.price) / t.price < 0.001 ? Math.min(c.positionUsd, c.capital) : 500;
    const units = sizeUsd / t.price;
    paper.unshift({ id: Date.now() + "-" + id, tokenId: id, symbol: t.symbol, side: "LONG", entry: t.price, units, sizeUsd, at: nowTime(), open: true, exit: null });
    savePaper(); renderPaper();
  }
  function closePaper(pid) {
    const p = paper.find((x) => x.id === pid); if (!p || !p.open) return;
    const t = byId(p.tokenId); p.open = false; p.exit = t ? t.price : p.entry; savePaper(); renderPaper();
  }
  function pnlOf(p) {
    const cur = p.open ? (byId(p.tokenId) ? byId(p.tokenId).price : p.entry) : p.exit;
    return (cur - p.entry) * p.units;
  }
  function renderPaper() {
    const total = paper.reduce((s, p) => s + pnlOf(p), 0);
    const openCount = paper.filter((p) => p.open).length;
    $("#statPnl").textContent = (total >= 0 ? "+" : "−") + fmtUSD(Math.abs(total)).slice(0);
    $("#statPnl").className = total >= 0 ? "pos" : "neg";
    $("#statPnlSub").textContent = paper.length ? `${openCount} open · ${paper.length - openCount} closed` : "No paper trades yet";
    $("#paperEmpty").style.display = paper.length ? "none" : "block";
    $("#paperSummary").innerHTML = `<div>Paper P&amp;L: <strong class="${total >= 0 ? "pos" : "neg"}">${total >= 0 ? "+" : "−"}${fmtUSD(Math.abs(total))}</strong></div><div>Open: ${openCount}</div><div>Trades: ${paper.length}</div>`;
    $("#paperBody").innerHTML = paper.map((p) => {
      const cur = p.open ? (byId(p.tokenId) ? byId(p.tokenId).price : p.entry) : p.exit;
      const pnl = pnlOf(p);
      return `<tr><td class="num">${p.at}</td><td><strong>${p.symbol}</strong></td><td>${p.side}${p.open ? "" : " · closed"}</td><td class="num">${fmtPrice(p.entry)}</td><td class="num">${fmtUSD(p.sizeUsd, 0)}<div class="token-sub">${p.units.toLocaleString("en-US", { maximumFractionDigits: 3 })} units</div></td><td class="num">${fmtPrice(cur)}</td><td class="num ${pnl >= 0 ? "pos" : "neg"}">${pnl >= 0 ? "+" : "−"}${fmtUSD(Math.abs(pnl))}</td><td>${p.open ? `<button class="btn small" data-close="${p.id}">Close</button>` : ""}</td></tr>`;
    }).join("");
    document.querySelectorAll("[data-close]").forEach((b) => b.onclick = () => closePaper(b.dataset.close));
  }

  function toggleWatch(id) { watchlist.has(id) ? watchlist.delete(id) : watchlist.add(id); saveWatch(); renderTable(); renderDetail(); }

  function selectToken(id) {
    selectedId = id;
    const t = byId(id);
    if (t) {
      const f = $("#calcForm");
      f.entry.value = t.price;
      if (!f.stop.value || Math.abs(parseFloat(f.stop.value) - t.price) / t.price > 0.5) f.stop.value = +(t.price * 0.92).toPrecision(6);
    }
    renderTable(); renderDetail(); renderCalc();
  }

  // Simulate a market tick (sample-mode demo of live updates)
  function tick() {
    tokens = tokens.map((t) => {
      const drift = (Math.random() - 0.47) * (t.volatility / 100) * 0.06;
      const price = Math.max(t.price * (1 + drift), t.price * 0.5);
      const trend = [...(t.trend || []), price].slice(-7);
      return scoreToken({ ...t, price, change24h: t.change24h + drift * 100, volume24h: Math.round(t.volume24h * (0.92 + Math.random() * 0.2)), trend });
    });
    runAgent(); renderTable(); renderDetail(); renderCalc(); renderPaper();
  }

  // ---------- Wiring ----------
  function wire() {
    ["searchInput", "categoryFilter", "riskFilter", "watchOnly"].forEach((id) => $("#" + id).addEventListener("input", renderTable));
    document.querySelectorAll("th[data-sort]").forEach((th) => th.addEventListener("click", () => {
      const k = th.dataset.sort;
      if (sortKey === k) sortDir *= -1; else { sortKey = k; sortDir = k === "symbol" ? 1 : -1; }
      renderTable();
    }));
    $("#tokenBody").addEventListener("click", (e) => {
      const w = e.target.closest("[data-watch]"); if (w) { toggleWatch(w.dataset.watch); return; }
      const pb = e.target.closest("[data-paper]"); if (pb) { selectToken(pb.dataset.paper); paperBuy(pb.dataset.paper); return; }
      const tr = e.target.closest("tr[data-id]"); if (tr) selectToken(tr.dataset.id);
    });
    $("#calcForm").addEventListener("input", () => { renderCalc(); renderDetail(); });
    $("#stop8Btn").onclick = () => { const f = $("#calcForm"); const e = parseFloat(f.entry.value); if (e > 0) { f.stop.value = +(e * 0.92).toPrecision(6); f.side.value = "long"; renderCalc(); } };
    $("#paperFromCalcBtn").onclick = () => { if (!selectedId) { alert("Select a token in the screener first."); return; } const c = computeCalc(); paperBuy(selectedId, c ? { sizeUsd: Math.min(c.positionUsd, c.capital) } : null); };
    $("#tickBtn").onclick = tick;
    $("#rescanBtn").onclick = () => { runAgent(); };
    $("#clearPaperBtn").onclick = () => { if (confirm("Clear the paper-trade log?")) { paper = []; savePaper(); renderPaper(); } };
    setInterval(() => { $("#clock").textContent = nowTime(); updateCountdown(); }, 1000);
  }
  function updateCountdown() {
    const end = new Date(CFG.hackathonDeadlineUtc || "2026-12-15T23:59:00Z");
    const ms = end - new Date();
    if (ms <= 0) { $("#countdown").textContent = "Deadline passed"; return; }
    const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
    $("#countdown").textContent = `⏳ ${d}d ${h}h ${m}m to deadline`;
  }

  // ---------- Boot ----------
  (async function boot() {
    const raw = await loadTokens();
    tokens = raw.map(scoreToken).sort((a, b) => b.sentinelScore - a.sentinelScore);
    wire();
    runAgent(); renderTable(); renderPaper(); renderCalc(); updateCountdown();
    if (tokens[0]) selectToken(tokens[0].id);
    console.info("[Sentinel] Ready. Mode:", CFG.useLiveData ? "live" : "sample", "· Tokens:", tokens.length, "· Data by CoinGecko API");
  })();
})();
