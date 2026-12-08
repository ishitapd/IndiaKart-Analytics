(() => {
  "use strict";

  const C = {
    indigo: "#4F46E5",
    indigoSoft: "#6366F1",
    teal: "#14B8A6",
    amber: "#F59E0B",
    saffron: "#FF9933",
    red: "#DC2626",
    green: "#16A34A",
    navy: "#1B2A4A",
    text: "#1F2937",
    muted: "#64748B",
    white: "#FFFFFF",
    palette: ["#4F46E5", "#14B8A6", "#F59E0B", "#FF9933", "#DC2626", "#16A34A", "#1B2A4A", "#6366F1", "#2DD4BF", "#FBBF24"],
  };

  const PAGES = [
    {
      id: "p1",
      title: "Revenue Overview",
      subtitle: "Topline marketplace performance, monthly seasonality, YoY trajectory, and top regional markets",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M7 15l4-4 4 3 5-7"/></svg>`,
    },
    {
      id: "p2",
      title: "Category Performance",
      subtitle: "Category revenue concentration, return rate by category, and top-performing SKUs (~80% order coverage)",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    },
    {
      id: "p3",
      title: "Customer Insights",
      subtitle: "Customer tier value, monthly acquisition, geographic state map, and age demographics",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    },
    {
      id: "p4",
      title: "Operations",
      subtitle: "Order fulfillment funnel, cancellation diagnostics, payment gateway reliability, and return reasons",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.79 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    },
    {
      id: "p5",
      title: "Inventory Alert",
      subtitle: "Warehouse stock distribution across 6 hubs, SKU fill rate against 95% target, and reorder triggers",
      icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    },
  ];

  const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  let DB = null;
  let ACTIVE_PAGE = "p1";
  let IDX = {};
  const STATE = {
    years: new Set(),
    states: new Set(),
    categories: new Set(),
    segments: new Set(),
    payments: new Set(),
    statuses: new Set(),
    p1Gran: "Month",
    p1Geo: "States",
    p2Drill: "Category",
    p4Dim: "Channel",
    p5Warehouses: new Set(),
  };

  // ── Formatting & Helpers ──
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const fmtInt = (n) => Math.round(n).toLocaleString("en-IN");
  const fmtINR = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const fmtCr = (n) => "₹" + (n / 1e7).toFixed(2) + " Cr";
  const fmtL = (n) => "₹" + (n / 1e5).toFixed(2) + " L";

  function sparkSVG(vals, color, isArea = false) {
    if (!vals || vals.length < 2) return "";
    const w = 72, h = 24, pad = 2;
    const min = Math.min(...vals), max = Math.max(...vals);
    const span = max - min || 1;
    const pts = vals.map((v, i) => {
      const x = pad + (i / (vals.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return [x.toFixed(1), y.toFixed(1)];
    });
    const d = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");
    const areaPath = isArea ? `<path d="${d} L${w - pad},${h - pad} L${pad},${h - pad} Z" fill="${color}" fill-opacity="0.16" />` : "";
    return `<svg class="kpi-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${areaPath}<path d="${d}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  }

  function baseLayout(height = 330, showLegend = true, extra = {}) {
    return Object.assign({
      paper_bgcolor: C.white,
      plot_bgcolor: C.white,
      font: { family: "Segoe UI, sans-serif", color: C.text, size: 12 },
      margin: { l: 48, r: 22, t: 28, b: 42 },
      height,
      showlegend: showLegend,
      hoverlabel: { bgcolor: C.navy, font: { color: C.white, size: 12 } },
      xaxis: { showgrid: false, linecolor: "#E2E8F0", automargin: true },
      yaxis: { gridcolor: "#F1F5F9", zeroline: false, automargin: true },
    }, extra);
  }

  const PLOT_CFG = { responsive: true, displayModeBar: false };

  function renderNav() {
    const nav = document.getElementById("navList");
    nav.innerHTML = PAGES.map((p) => `
      <button type="button" class="nav-btn ${p.id === ACTIVE_PAGE ? "active" : ""}" data-page="${p.id}">
        ${p.icon}
        <span>${p.title}</span>
      </button>
    `).join("");
    nav.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        ACTIVE_PAGE = btn.dataset.page;
        document.getElementById("sidebar").classList.remove("open");
        renderNav();
        renderActivePage();
      });
    });
  }

  function renderSlicers() {
    const M = DB.meta;
    const defs = [
      { key: "years", label: "Year", opts: M.years.map((v, i) => [i, String(v)]), placeholder: "All years" },
      { key: "states", label: "State", opts: M.states.map((v, i) => [i, v]), placeholder: "All 18 states" },
      { key: "categories", label: "Category", opts: M.categories.map((v, i) => [i, v]), placeholder: "All 10 categories" },
      { key: "segments", label: "Segment", opts: M.segments.map((v, i) => [i, v]), placeholder: "All segments" },
      { key: "payments", label: "Payment", opts: M.payments.map((v, i) => [i, v]), placeholder: "All methods" },
      { key: "statuses", label: "Order status", opts: M.statuses.map((v, i) => [i, v]), placeholder: "All statuses" },
    ];

    const grid = document.getElementById("slicersGrid");
    grid.innerHTML = defs.map((d) => {
      const sel = STATE[d.key];
      let text = d.placeholder;
      if (sel.size > 0 && !(d.key === "years" && sel.size === M.years.length)) {
        const names = d.opts.filter(([i]) => sel.has(i)).map(([, lbl]) => lbl);
        text = names.length <= 2 ? names.join(", ") : `${names.length} selected`;
      } else if (d.key === "years" && sel.size === 0) {
        text = "None (All)";
      }
      const isFiltered = (d.key === "years" ? (sel.size > 0 && sel.size < M.years.length) : sel.size > 0);
      return `
        <div class="slicer-wrap" data-slicer="${d.key}">
          <span class="slicer-label">${d.label}</span>
          <button type="button" class="slicer-trigger ${isFiltered ? "filtered" : ""}">
            <span class="txt">${esc(text)}</span>
            <span>▾</span>
          </button>
          <div class="slicer-menu">
            <div class="slicer-clear-row">
              <span>${d.label}</span>
              <button type="button" data-clear="${d.key}">${d.key === "years" ? "Select all" : "Clear"}</button>
            </div>
            ${d.opts.map(([idx, lbl]) => `
              <label class="slicer-opt">
                <input type="checkbox" value="${idx}" ${sel.has(idx) ? "checked" : ""} />
                <span>${esc(lbl)}</span>
              </label>
            `).join("")}
          </div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".slicer-wrap").forEach((wrap) => {
      const key = wrap.dataset.slicer;
      const trig = wrap.querySelector(".slicer-trigger");
      const menu = wrap.querySelector(".slicer-menu");
      trig.addEventListener("click", (e) => {
        e.stopPropagation();
        const wasOpen = menu.classList.contains("open");
        document.querySelectorAll(".slicer-menu.open").forEach((m) => m.classList.remove("open"));
        if (!wasOpen) menu.classList.add("open");
      });
      menu.addEventListener("click", (e) => e.stopPropagation());
      menu.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.addEventListener("change", () => {
          const val = Number(cb.value);
          if (cb.checked) STATE[key].add(val);
          else STATE[key].delete(val);
          updateSlicerLabel(wrap, key);
          renderActivePage();
        });
      });
      menu.querySelector("[data-clear]").addEventListener("click", () => {
        if (key === "years") {
          STATE.years = new Set(M.years.map((_, i) => i));
          menu.querySelectorAll("input").forEach((i) => (i.checked = true));
        } else {
          STATE[key].clear();
          menu.querySelectorAll("input").forEach((i) => (i.checked = false));
        }
        updateSlicerLabel(wrap, key);
        renderActivePage();
      });
    });

    document.getElementById("catNote").style.display = STATE.categories.size > 0 ? "block" : "none";
  }

  function updateSlicerLabel(wrap, key) {
    const M = DB.meta;
    const mapOpts = {
      years: [M.years.map(String), "All years"],
      states: [M.states, "All 18 states"],
      categories: [M.categories, "All 10 categories"],
      segments: [M.segments, "All segments"],
      payments: [M.payments, "All methods"],
      statuses: [M.statuses, "All statuses"],
    };
    const [labels, ph] = mapOpts[key];
    const sel = STATE[key];
    let text = ph;
    if (sel.size > 0 && !(key === "years" && sel.size === M.years.length)) {
      const chosen = Array.from(sel).sort((a, b) => a - b).map((i) => labels[i]);
      text = chosen.length <= 2 ? chosen.join(", ") : `${chosen.length} selected`;
    }
    const isFiltered = key === "years" ? (sel.size > 0 && sel.size < M.years.length) : sel.size > 0;
    const trig = wrap.querySelector(".slicer-trigger");
    trig.classList.toggle("filtered", isFiltered);
    trig.querySelector(".txt").textContent = text;
    document.getElementById("catNote").style.display = STATE.categories.size > 0 ? "block" : "none";
  }

  // ── Filter Engine (matches utils/dashboard_ui.py 1:1) ──
  function computeFiltered() {
    const O = DB.orders;
    const M = DB.meta;
    const N = O.amt.length;

    const useYr = STATE.years.size > 0 && STATE.years.size < M.years.length;
    const useSt = STATE.states.size > 0;
    const useSg = STATE.segments.size > 0;
    const usePy = STATE.payments.size > 0;
    const useSs = STATE.statuses.size > 0;
    const catActive = STATE.categories.size > 0;

    let catBitmask = 0;
    if (catActive) {
      STATE.categories.forEach((cIdx) => { catBitmask |= (1 << cIdx); });
    }

    const orderMask = new Uint8Array(N);
    const fOrders = [];
    for (let i = 0; i < N; i++) {
      if (useYr && !STATE.years.has(M.ymMeta[O.ym[i]][0])) continue;
      if (useSt && !STATE.states.has(O.st[i])) continue;
      if (useSg && !STATE.segments.has(O.sg[i])) continue;
      if (usePy && !STATE.payments.has(O.py[i])) continue;
      if (useSs && !STATE.statuses.has(O.ss[i])) continue;
      if (catActive && (O.cm[i] & catBitmask) === 0) continue;
      orderMask[i] = 1;
      fOrders.push(i);
    }

    const CU = DB.customers;
    const fCustomers = [];
    for (let i = 0; i < CU.age.length; i++) {
      if (useSt && !STATE.states.has(CU.st[i])) continue;
      if (useSg && !STATE.segments.has(CU.sg[i])) continue;
      fCustomers.push(i);
    }

    document.getElementById("scopePill").textContent = `${fmtInt(fOrders.length)} / ${fmtInt(N)} orders`;
    return { fOrders, orderMask, catActive, fCustomers };
  }

  // ── Page 1: Revenue Overview ──
  function renderPage1(f) {
    const root = document.getElementById("pageRoot");
    if (f.fOrders.length === 0) {
      root.innerHTML = `<div class="empty-warn">No orders match the selected filters. Click Reset filters above.</div>`;
      return;
    }

    const O = DB.orders;
    const M = DB.meta;
    let gmv = 0, netRev = 0, deliveredCnt = 0, cancelledCnt = 0;
    const byYm = Array.from({ length: M.yms.length }, (_, i) => ({
      ym: M.yms[i], gmv: 0, orders: 0, delRev: 0, delCnt: 0, cancelCnt: 0,
    }));

    for (const i of f.fOrders) {
      const a = O.amt[i];
      const s = O.ss[i];
      const ymIdx = O.ym[i];
      gmv += a;
      byYm[ymIdx].gmv += a;
      byYm[ymIdx].orders += 1;
      if (s === IDX.delivered) {
        netRev += a;
        deliveredCnt++;
        byYm[ymIdx].delRev += a;
        byYm[ymIdx].delCnt++;
      } else if (s === IDX.cancelled) {
        cancelledCnt++;
        byYm[ymIdx].cancelCnt++;
      }
    }

    const totalOrders = f.fOrders.length;
    const aov = deliveredCnt > 0 ? netRev / deliveredCnt : 0;
    const cancelRate = (cancelledCnt / totalOrders) * 100;
    const activeMonths = byYm.filter((m) => m.orders > 0);
    const spGmv = activeMonths.map((m) => +(m.gmv / 1e7).toFixed(2));
    const spNet = activeMonths.map((m) => +(m.delRev / 1e7).toFixed(2));
    const spOrd = activeMonths.map((m) => m.orders);
    const spAov = activeMonths.map((m) => (m.delCnt > 0 ? Math.round(m.delRev / m.delCnt) : 0));
    const spCan = activeMonths.map((m) => +((m.cancelCnt / m.orders) * 100).toFixed(2));

    let momGmv = 0, momOrd = 0, momAov = 0;
    if (activeMonths.length >= 2) {
      const cur = activeMonths[activeMonths.length - 1];
      const prv = activeMonths[activeMonths.length - 2];
      momGmv = prv.gmv ? ((cur.gmv - prv.gmv) / prv.gmv) * 100 : 0;
      momOrd = prv.orders ? ((cur.orders - prv.orders) / prv.orders) * 100 : 0;
      const curA = cur.delCnt ? cur.delRev / cur.delCnt : 0;
      const prvA = prv.delCnt ? prv.delRev / prv.delCnt : 0;
      momAov = prvA ? ((curA - prvA) / prvA) * 100 : 0;
    }

    // Top 2 States for insight
    const stAgg = new Float64Array(M.states.length);
    for (const i of f.fOrders) stAgg[O.st[i]] += O.amt[i];
    const stSorted = M.states.map((name, idx) => ({ name, gmv: stAgg[idx] })).sort((a, b) => b.gmv - a.gmv);
    const top2Share = gmv > 0 ? (((stSorted[0]?.gmv || 0) + (stSorted[1]?.gmv || 0)) / gmv) * 100 : 0;
    const top2Text = [stSorted[0]?.name, stSorted[1]?.name].filter(Boolean).join(" & ");

    root.innerHTML = `
      <div class="kpi-grid-5">
        <div class="kpi-card">
          <div class="kpi-title">Gross Merchandise Value</div>
          <div class="kpi-val">${fmtCr(gmv)}</div>
          <div class="kpi-bottom">
            <span class="kpi-delta ${momGmv >= 0 ? "good" : "bad"}">${momGmv >= 0 ? "+" : ""}${momGmv.toFixed(1)}% latest mo</span>
            ${sparkSVG(spGmv, C.indigo)}
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Net Revenue (Delivered)</div>
          <div class="kpi-val">${fmtCr(netRev)}</div>
          <div class="kpi-bottom">
            <span class="kpi-delta neutral">${gmv > 0 ? ((netRev / gmv) * 100).toFixed(1) : 0}% of GMV</span>
            ${sparkSVG(spNet, C.teal, true)}
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Total Orders</div>
          <div class="kpi-val">${fmtInt(totalOrders)}</div>
          <div class="kpi-bottom">
            <span class="kpi-delta ${momOrd >= 0 ? "good" : "bad"}">${momOrd >= 0 ? "+" : ""}${momOrd.toFixed(1)}% latest mo</span>
            ${sparkSVG(spOrd, C.indigoSoft)}
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Average Order Value</div>
          <div class="kpi-val">${fmtINR(aov)}</div>
          <div class="kpi-bottom">
            <span class="kpi-delta ${momAov >= 0 ? "good" : "bad"}">${momAov >= 0 ? "+" : ""}${momAov.toFixed(1)}% latest mo</span>
            ${sparkSVG(spAov, C.amber)}
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Cancellation Rate</div>
          <div class="kpi-val">${cancelRate.toFixed(2)}%</div>
          <div class="kpi-bottom">
            <span class="kpi-delta ${cancelRate <= 10 ? "good" : "bad"}">${(cancelRate - 10) >= 0 ? "+" : ""}${(cancelRate - 10).toFixed(2)} pp vs 10%</span>
            ${sparkSVG(spCan, C.red)}
          </div>
        </div>
      </div>

      <div class="grid-3-2">
        <div class="card">
          <div class="card-head">
            <h2 class="card-title">GMV &amp; Order Volume Trend</h2>
            <div class="seg-ctrl" id="p1GranCtrl">
              ${["Month", "Quarter", "Year"].map((g) => `<button type="button" class="${STATE.p1Gran === g ? "active" : ""}" data-v="${g}">${g}</button>`).join("")}
            </div>
          </div>
          <div class="plot-box" id="p1TrendPlot"></div>
          ${STATE.p1Gran === "Month" ? `<p class="card-caption">Saffron bars highlight Oct–Nov Diwali festive season months.</p>` : ""}
        </div>

        <div class="card">
          <div class="card-head">
            <h2 class="card-title">Top 10 Markets by GMV</h2>
            <div class="seg-ctrl" id="p1GeoCtrl">
              ${["States", "Cities"].map((g) => `<button type="button" class="${STATE.p1Geo === g ? "active" : ""}" data-v="${g}">${g}</button>`).join("")}
            </div>
          </div>
          <div class="plot-box" id="p1GeoPlot"></div>
        </div>
      </div>

      <div class="grid-3-2">
        <div class="card">
          <div class="card-head">
            <h2 class="card-title">Year-over-Year Monthly Revenue Comparison</h2>
          </div>
          <div class="plot-box" id="p1YoyPlot" style="min-height:270px;"></div>
        </div>

        <div class="card">
          <div class="card-head"><h2 class="card-title">Key Business Insights</h2></div>
          <div class="insights-list">
            <div class="insight-item"><span class="badge blue">Revenue Mix</span><strong>${fmtCr(netRev)}</strong> realised out of <strong>${fmtCr(gmv)}</strong> GMV (<strong>${gmv ? ((netRev / gmv) * 100).toFixed(1) : 0}%</strong> conversion); the rest is lost to cancellations, returns, and open orders.</div>
            <div class="insight-item"><span class="badge orange">Seasonality</span>Monthly GMV holds steady around ₹12–14 Cr with <strong>only ~5% Diwali uplift (Oct–Nov)</strong> and mild Feb dips — demand is non-seasonal.</div>
            <div class="insight-item"><span class="badge red">Alert</span>Cancellation rate stands at <strong>${cancelRate.toFixed(2)}%</strong> vs the <strong>&lt; 10% target</strong>, making cancellation recovery the fastest lever to grow Net Revenue.</div>
            <div class="insight-item"><span class="badge green">Top Markets</span><strong>${esc(top2Text)}</strong> together generate <strong>${top2Share.toFixed(1)}%</strong> of filtered GMV.</div>
          </div>
        </div>
      </div>
    `;

    // Wire segmented controls
    root.querySelectorAll("#p1GranCtrl button").forEach((b) => {
      b.addEventListener("click", () => { STATE.p1Gran = b.dataset.v; renderPage1(f); });
    });
    root.querySelectorAll("#p1GeoCtrl button").forEach((b) => {
      b.addEventListener("click", () => { STATE.p1Geo = b.dataset.v; renderPage1(f); });
    });

    // Plot 1: Trend
    let tRows = [];
    if (STATE.p1Gran === "Month") {
      tRows = activeMonths.map((m) => ({
        x: m.ym,
        gmvCr: +(m.gmv / 1e7).toFixed(2),
        orders: m.orders,
        color: (m.ym.endsWith("-10") || m.ym.endsWith("-11")) ? C.saffron : C.indigo,
      }));
    } else if (STATE.p1Gran === "Quarter") {
      const qMap = M.yqs.map((q) => ({ x: q, gmv: 0, orders: 0 }));
      for (const i of f.fOrders) {
        const qi = M.ymMeta[O.ym[i]][1];
        qMap[qi].gmv += O.amt[i];
        qMap[qi].orders += 1;
      }
      tRows = qMap.filter((r) => r.orders > 0).map((r) => ({ x: r.x, gmvCr: +(r.gmv / 1e7).toFixed(2), orders: r.orders, color: C.indigo }));
    } else {
      const yMap = M.years.map((y) => ({ x: String(y), gmv: 0, orders: 0 }));
      for (const i of f.fOrders) {
        const yi = M.ymMeta[O.ym[i]][0];
        yMap[yi].gmv += O.amt[i];
        yMap[yi].orders += 1;
      }
      tRows = yMap.filter((r) => r.orders > 0).map((r) => ({ x: r.x, gmvCr: +(r.gmv / 1e7).toFixed(2), orders: r.orders, color: C.indigo }));
    }

    Plotly.newPlot("p1TrendPlot", [
      {
        type: "bar",
        x: tRows.map((r) => r.x),
        y: tRows.map((r) => r.gmvCr),
        name: "GMV (₹ Cr)",
        marker: { color: tRows.map((r) => r.color) },
        hovertemplate: "<b>%{x}</b><br>GMV: ₹%{y:.2f} Cr<extra></extra>",
      },
      {
        type: "scatter",
        mode: "lines+markers",
        x: tRows.map((r) => r.x),
        y: tRows.map((r) => r.orders),
        name: "Orders",
        yaxis: "y2",
        line: { color: C.teal, width: 2.5 },
        marker: { color: C.teal, size: 6 },
        hovertemplate: "<b>%{x}</b><br>Orders: %{y:,}<extra></extra>",
      },
    ], baseLayout(330, true, {
      margin: { l: 52, r: 52, t: 32, b: STATE.p1Gran === "Month" ? 64 : 38 },
      legend: { orientation: "h", y: 1.12, x: 1, xanchor: "right" },
      xaxis: { showgrid: false, tickangle: STATE.p1Gran === "Month" ? -40 : 0, type: "category" },
      yaxis: { title: "GMV (₹ Cr)", gridcolor: "#F1F5F9" },
      yaxis2: { title: "Orders", overlaying: "y", side: "right", showgrid: false },
    }), PLOT_CFG);

    // Plot 2: Top 10 States or Cities
    let geoList = [];
    if (STATE.p1Geo === "States") {
      geoList = stSorted.filter((s) => s.gmv > 0).slice(0, 10).map((s) => {
        const cnt = f.fOrders.reduce((acc, i) => acc + (M.states[O.st[i]] === s.name ? 1 : 0), 0);
        return { name: s.name, cr: +(s.gmv / 1e7).toFixed(2), share: gmv > 0 ? (s.gmv / gmv) * 100 : 0, orders: cnt };
      });
    } else {
      const ctAgg = new Float64Array(M.cities.length);
      const ctCnt = new Int32Array(M.cities.length);
      for (const i of f.fOrders) {
        ctAgg[O.ct[i]] += O.amt[i];
        ctCnt[O.ct[i]] += 1;
      }
      geoList = M.cities.map((name, idx) => ({ name, gmv: ctAgg[idx], orders: ctCnt[idx] }))
        .filter((c) => c.gmv > 0).sort((a, b) => b.gmv - a.gmv).slice(0, 10)
        .map((c) => ({ name: c.name, cr: +(c.gmv / 1e7).toFixed(2), share: gmv > 0 ? (c.gmv / gmv) * 100 : 0, orders: c.orders }));
    }
    const maxGeo = Math.max(...geoList.map((g) => g.cr), 1);

    Plotly.newPlot("p1GeoPlot", [{
      type: "bar",
      orientation: "h",
      y: geoList.map((g) => g.name),
      x: geoList.map((g) => g.cr),
      text: geoList.map((g) => `₹${g.cr.toFixed(1)} Cr (${g.share.toFixed(1)}%)`),
      textposition: "outside",
      customdata: geoList.map((g) => [g.orders, g.share.toFixed(1)]),
      marker: { color: STATE.p1Geo === "States" ? C.teal : C.indigo },
      hovertemplate: "<b>%{y}</b><br>GMV: ₹%{x:.2f} Cr<br>Orders: %{customdata[0]:,}<br>Share: %{customdata[1]}%<extra></extra>",
    }], baseLayout(340, false, {
      margin: { l: 115, r: 22, t: 18, b: 42 },
      yaxis: { autorange: "reversed", showgrid: false },
      xaxis: { title: "GMV (₹ Cr)", range: [0, maxGeo * 1.38], gridcolor: "#F1F5F9" },
    }), PLOT_CFG);

    // Plot 3: YoY Grouped Bars
    const yrColors = [C.indigo, C.saffron, C.teal];
    const yoyTraces = M.years.map((yr, yi) => {
      const mSums = new Float64Array(12);
      for (const i of f.fOrders) {
        const meta = M.ymMeta[O.ym[i]];
        if (meta[0] === yi) mSums[meta[2] - 1] += O.amt[i];
      }
      const ys = Array.from(mSums, (v) => +(v / 1e7).toFixed(2));
      if (ys.every((v) => v === 0)) return null;
      return {
        type: "bar",
        name: String(yr),
        x: MONTH_LABELS,
        y: ys,
        marker: { color: yrColors[yi % yrColors.length] },
        hovertemplate: `<b>%{x} ${yr}</b><br>GMV: ₹%{y:.2f} Cr<extra></extra>`,
      };
    }).filter(Boolean);

    Plotly.newPlot("p1YoyPlot", yoyTraces, baseLayout(275, true, {
      barmode: "group",
      margin: { l: 48, r: 16, t: 30, b: 34 },
      legend: { orientation: "h", y: 1.14, x: 1, xanchor: "right" },
      yaxis: { title: "GMV (₹ Cr)", gridcolor: "#F1F5F9" },
    }), PLOT_CFG);
  }

  // ── Page 2: Category Performance ──
  function renderPage2(f) {
    const root = document.getElementById("pageRoot");
    const IT = DB.items;
    const P = DB.products;
    const O = DB.orders;
    const M = DB.meta;

    const useCats = f.catActive;
    const fItems = [];
    for (let i = 0; i < IT.o.length; i++) {
      const oIdx = IT.o[i];
      if (!f.orderMask[oIdx]) continue;
      if (useCats && !STATE.categories.has(P[IT.p[i]][2])) continue;
      fItems.push(i);
    }

    if (fItems.length === 0) {
      root.innerHTML = `<div class="empty-warn">No order item rows match the active filters. Click Reset filters above.</div>`;
      return;
    }

    const catMap = M.categories.map((name, idx) => ({
      idx, name, rev: 0, qty: 0, orderSet: new Set(), retSet: new Set(),
    }));
    const subMap = M.subcategories.map((name, idx) => ({
      idx, name, catName: "", rev: 0,
    }));
    const linkedOrders = new Set();
    const prodAgg = new Map();

    for (const i of fItems) {
      const oIdx = IT.o[i];
      const pIdx = IT.p[i];
      const prod = P[pIdx];
      const catIdx = prod[2];
      const subIdx = prod[3];
      const qty = IT.q[i];
      const price = IT.t[i];

      linkedOrders.add(oIdx);
      const cObj = catMap[catIdx];
      cObj.rev += price;
      cObj.qty += qty;
      cObj.orderSet.add(oIdx);
      if (O.rr[oIdx] >= 0) cObj.retSet.add(oIdx);

      subMap[subIdx].rev += price;
      subMap[subIdx].catName = M.categories[catIdx];

      let pa = prodAgg.get(pIdx);
      if (!pa) {
        pa = { pIdx, prod, rev: 0, qty: 0, orders: new Set() };
        prodAgg.set(pIdx, pa);
      }
      pa.rev += price;
      pa.qty += qty;
      pa.orders.add(oIdx);
    }

    const catStats = catMap.filter((c) => c.rev > 0).sort((a, b) => b.rev - a.rev);
    const totalCatRev = catStats.reduce((s, c) => s + c.rev, 0);
    catStats.forEach((c) => {
      c.revCr = +(c.rev / 1e7).toFixed(2);
      c.share = totalCatRev > 0 ? (c.rev / totalCatRev) * 100 : 0;
      c.orders = c.orderSet.size;
      c.retOrders = c.retSet.size;
      c.retRate = c.orders > 0 ? (c.retOrders / c.orders) * 100 : 0;
    });

    const totalCatLinks = catStats.reduce((s, c) => s + c.orders, 0);
    const totalCatRets = catStats.reduce((s, c) => s + c.retOrders, 0);
    const overallItemRet = totalCatLinks > 0 ? (totalCatRets / totalCatLinks) * 100 : 0;
    const topCat = catStats[0];
    const coverage = f.fOrders.length > 0 ? (linkedOrders.size / f.fOrders.length) * 100 : 0;
    const bottom4Share = catStats.length >= 4
      ? catStats.slice(-4).reduce((s, c) => s + c.share, 0)
      : catStats.reduce((s, c) => s + c.share, 0);

    const topProds = Array.from(prodAgg.values()).sort((a, b) => b.rev - a.rev).slice(0, 10);

    root.innerHTML = `
      <div class="kpi-grid-4">
        <div class="kpi-card">
          <div class="kpi-title">Leading Category</div>
          <div class="kpi-val" style="font-size:22px;">${esc(topCat.name)}</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">₹${topCat.revCr.toFixed(2)} Cr item revenue</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Top Category Share</div>
          <div class="kpi-val">${topCat.share.toFixed(1)}%</div>
          <div class="kpi-bottom"><span class="kpi-delta ${topCat.share > 55 ? "bad" : "neutral"}">${topCat.share > 50 ? "Near 60% concentration risk" : "Diversified mix"}</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Item-Linked Return Rate</div>
          <div class="kpi-val">${overallItemRet.toFixed(1)}%</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">Even spread across categories</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Item-Linked Orders</div>
          <div class="kpi-val">${fmtInt(linkedOrders.size)}</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">${coverage.toFixed(1)}% of filtered orders</span></div>
        </div>
      </div>

      <div class="grid-4-3-4">
        <div class="card">
          <div class="card-head">
            <h2 class="card-title">Revenue by Category</h2>
            <div class="seg-ctrl" id="p2DrillCtrl">
              ${["Category", "Subcategory"].map((d) => `<button type="button" class="${STATE.p2Drill === d ? "active" : ""}" data-v="${d}">${d}</button>`).join("")}
            </div>
          </div>
          <div class="plot-box" id="p2CatPlot" style="min-height:350px;"></div>
        </div>

        <div class="card">
          <div class="card-head"><h2 class="card-title">Category Revenue Share</h2></div>
          <div class="plot-box" id="p2DonutPlot" style="min-height:350px;"></div>
        </div>

        <div class="card">
          <div class="card-head"><h2 class="card-title">Return Rate by Category (%)</h2></div>
          <div class="plot-box" id="p2RetPlot" style="min-height:350px;"></div>
        </div>
      </div>

      <div class="grid-3-2">
        <div class="card">
          <div class="card-head"><h2 class="card-title">Top 10 Products by Revenue</h2></div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th><th>Category</th><th>Brand</th>
                  <th class="num">Orders</th><th class="num">Units</th><th class="num">Revenue</th><th class="num">Rating</th>
                </tr>
              </thead>
              <tbody>
                ${topProds.map((tp) => `
                  <tr>
                    <td>${esc(tp.prod[1])}</td>
                    <td>${esc(M.categories[tp.prod[2]])}</td>
                    <td>${esc(tp.prod[4])}</td>
                    <td class="num">${fmtInt(tp.orders.size)}</td>
                    <td class="num">${fmtInt(tp.qty)}</td>
                    <td class="num"><strong>${fmtINR(tp.rev)}</strong></td>
                    <td class="num">${tp.prod[5].toFixed(1)} ★</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h2 class="card-title">Key Business Insights</h2></div>
          <div class="insights-list">
            <div class="insight-item"><span class="badge orange">Concentration Risk</span><strong>${esc(topCat.name)}</strong> drives <strong>${topCat.share.toFixed(1)}%</strong> of category revenue — just shy of the <strong>60% risk ceiling</strong>. Supply or demand shocks here directly threaten topline performance.</div>
            <div class="insight-item"><span class="badge red">Long Tail</span>The bottom 4 categories contribute only <strong>${bottom4Share.toFixed(1)}%</strong> combined; bundle promotions or catalog rationalisation could improve margin efficiency.</div>
            <div class="insight-item"><span class="badge blue">Uniform Returns</span>Return rates cluster tightly (~19–22% on item-linked orders) across all categories — returns are driven by platform logistics rather than one defective category.</div>
            <div class="insight-item"><span class="badge gray">Data Note</span>Category metrics reflect the <strong>~80% of orders</strong> present in <code>order_items</code>.</div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("#p2DrillCtrl button").forEach((b) => {
      b.addEventListener("click", () => { STATE.p2Drill = b.dataset.v; renderPage2(f); });
    });

    if (STATE.p2Drill === "Category") {
      const maxC = Math.max(...catStats.map((c) => c.revCr), 1);
      Plotly.newPlot("p2CatPlot", [{
        type: "bar",
        orientation: "h",
        y: catStats.map((c) => c.name),
        x: catStats.map((c) => c.revCr),
        text: catStats.map((c) => `₹${c.revCr.toFixed(1)} Cr (${c.share.toFixed(1)}%)`),
        textposition: "outside",
        customdata: catStats.map((c) => [c.orders, c.qty]),
        marker: { color: C.indigo },
        hovertemplate: "<b>%{y}</b><br>Revenue: ₹%{x:.2f} Cr<br>Orders: %{customdata[0]:,}<br>Units: %{customdata[1]:,}<extra></extra>",
      }], baseLayout(350, false, {
        margin: { l: 118, r: 24, t: 18, b: 42 },
        yaxis: { autorange: "reversed", showgrid: false },
        xaxis: { title: "Revenue (₹ Cr)", range: [0, maxC * 1.44], gridcolor: "#F1F5F9" },
      }), PLOT_CFG);
    } else {
      const topSub = subMap.filter((s) => s.rev > 0).sort((a, b) => b.rev - a.rev).slice(0, 12);
      const maxS = Math.max(...topSub.map((s) => s.rev / 1e7), 1);
      Plotly.newPlot("p2CatPlot", [{
        type: "bar",
        orientation: "h",
        y: topSub.map((s) => s.name),
        x: topSub.map((s) => +(s.rev / 1e7).toFixed(2)),
        text: topSub.map((s) => `₹${(s.rev / 1e7).toFixed(1)} Cr`),
        textposition: "outside",
        customdata: topSub.map((s) => s.catName),
        marker: { color: topSub.map((s) => C.palette[M.categories.indexOf(s.catName) % C.palette.length]) },
        hovertemplate: "<b>%{y}</b> (%{customdata})<br>Revenue: ₹%{x:.2f} Cr<extra></extra>",
      }], baseLayout(350, false, {
        margin: { l: 120, r: 24, t: 18, b: 42 },
        yaxis: { autorange: "reversed", showgrid: false },
        xaxis: { title: "Revenue (₹ Cr)", range: [0, maxS * 1.28], gridcolor: "#F1F5F9" },
      }), PLOT_CFG);
    }

    // Donut
    const donutRows = catStats.slice(0, 5).map((c) => ({ name: c.name, val: c.rev }));
    const otherRev = catStats.slice(5).reduce((s, c) => s + c.rev, 0);
    if (otherRev > 0) donutRows.push({ name: "Other (5 Cats)", val: otherRev });
    Plotly.newPlot("p2DonutPlot", [{
      type: "pie",
      hole: 0.52,
      labels: donutRows.map((d) => d.name),
      values: donutRows.map((d) => d.val),
      textinfo: "percent+label",
      textposition: "inside",
      marker: { colors: C.palette },
      hovertemplate: "<b>%{label}</b><br>Share: %{percent}<extra></extra>",
    }], baseLayout(350, false, { margin: { l: 10, r: 10, t: 18, b: 14 } }), PLOT_CFG);

    // Return Rate by Category
    const retSorted = [...catStats].sort((a, b) => b.retRate - a.retRate);
    const maxR = Math.max(...retSorted.map((c) => c.retRate), 1);
    Plotly.newPlot("p2RetPlot", [{
      type: "bar",
      orientation: "h",
      y: retSorted.map((c) => c.name),
      x: retSorted.map((c) => +c.retRate.toFixed(2)),
      text: retSorted.map((c) => `${c.retRate.toFixed(1)}%`),
      textposition: "outside",
      customdata: retSorted.map((c) => [c.retOrders, c.orders]),
      marker: { color: C.amber },
      hovertemplate: "<b>%{y}</b><br>Return Rate: %{x:.2f}%<br>Returned Orders: %{customdata[0]:,} / %{customdata[1]:,}<extra></extra>",
    }], baseLayout(350, false, {
      margin: { l: 118, r: 22, t: 18, b: 42 },
      yaxis: { autorange: "reversed", showgrid: false },
      xaxis: { title: "Return Records / Category Orders (%)", range: [0, maxR * 1.28], gridcolor: "#F1F5F9" },
    }), PLOT_CFG);
  }

  // ── Page 3: Customer Insights ──
  function renderPage3(f) {
    const root = document.getElementById("pageRoot");
    if (f.fCustomers.length === 0) {
      root.innerHTML = `<div class="empty-warn">No customers match the active filters. Click Reset filters above.</div>`;
      return;
    }

    const CU = DB.customers;
    const O = DB.orders;
    const M = DB.meta;

    const segMap = M.segments.map((name) => ({ name, count: 0, totalSpent: 0, totalOrd: 0 }));
    const regCounts = new Int32Array(M.regMonths.length);
    const ages = [];
    let activeCnt = 0, sumOrders = 0, sumSpent = 0;

    for (const i of f.fCustomers) {
      const s = segMap[CU.sg[i]];
      s.count++;
      s.totalSpent += CU.sp[i];
      s.totalOrd += CU.ord[i];
      if (CU.ord[i] > 0) activeCnt++;
      sumOrders += CU.ord[i];
      sumSpent += CU.sp[i];
      regCounts[CU.rm[i]]++;
      ages.push(CU.age[i]);
    }

    const segStats = segMap.filter((s) => s.count > 0).map((s) => ({
      ...s,
      avgClv: s.totalSpent / s.count,
      avgOrders: s.totalOrd / s.count,
    })).sort((a, b) => b.avgClv - a.avgClv);

    const prem = segStats.find((s) => s.name === "Premium");
    const reg = segStats.find((s) => s.name === "Regular");
    const ratio = prem && reg && reg.avgClv > 0 ? prem.avgClv / reg.avgClv : 0;
    const zeroCnt = f.fCustomers.length - activeCnt;

    root.innerHTML = `
      <div class="kpi-grid-4">
        <div class="kpi-card">
          <div class="kpi-title">Customers in Scope</div>
          <div class="kpi-val">${fmtInt(f.fCustomers.length)}</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">10,000 total base</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Active Customers</div>
          <div class="kpi-val">${fmtInt(activeCnt)}</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">${fmtInt(zeroCnt)} with 0 orders</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Premium Avg CLV</div>
          <div class="kpi-val">${prem ? fmtL(prem.avgClv) : "N/A"}</div>
          <div class="kpi-bottom">${ratio > 0 ? `<span class="kpi-delta neutral">${ratio.toFixed(2)}x Regular (PRD expected 3x)</span>` : ""}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Avg Lifetime Orders</div>
          <div class="kpi-val">${(sumOrders / f.fCustomers.length).toFixed(2)}</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">Overall Avg CLV ${fmtL(sumSpent / f.fCustomers.length)}</span></div>
        </div>
      </div>

      <div class="grid-3-3-4">
        <div class="card">
          <div class="card-head"><h2 class="card-title">Customer Segment Breakdown</h2></div>
          <div class="plot-box" id="p3SegDonut"></div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Average CLV by Segment</h2></div>
          <div class="plot-box" id="p3ClvBar"></div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">New Customers Registered per Month</h2></div>
          <div class="plot-box" id="p3RegArea" style="min-height:295px;"></div>
          <p class="card-caption">Issue (d): Registrations span back to 2020; ~20% of orders precede registration_date.</p>
        </div>
      </div>

      <div class="grid-4-3-3">
        <div class="card">
          <div class="card-head"><h2 class="card-title">Top 10 States Revenue Map (India)</h2></div>
          <div class="plot-box" id="p3Map"></div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Customer Age Distribution</h2></div>
          <div class="plot-box" id="p3Age"></div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Key Business Insights</h2></div>
          <div class="insights-list">
            <div class="insight-item"><span class="badge blue">Tier Economics</span><strong>Premium</strong> (15% of customers) holds the highest CLV (<strong>${prem ? fmtL(prem.avgClv) : "N/A"}</strong>), yet sits at <strong>${ratio.toFixed(2)}x Regular</strong> — lower than the expected 3x because AOV is nearly flat across segments.</div>
            <div class="insight-item"><span class="badge green">Core Base</span><strong>Regular</strong> (40% of customers) drives <strong>~47%</strong> of total lifetime spend — converting them into Premium via loyalty tiers is the largest upside.</div>
            <div class="insight-item"><span class="badge orange">Data Quirk</span>Customers tagged <strong>New</strong> average <strong>4.3 orders</strong> despite the dictionary rule of &lt; 3 orders.</div>
          </div>
        </div>
      </div>
    `;

    Plotly.newPlot("p3SegDonut", [{
      type: "pie",
      hole: 0.5,
      labels: segStats.map((s) => s.name),
      values: segStats.map((s) => s.count),
      textinfo: "percent+label",
      textposition: "inside",
      marker: { colors: C.palette },
    }], baseLayout(320, false, { margin: { l: 10, r: 10, t: 18, b: 14 } }), PLOT_CFG);

    const clvAsc = [...segStats].sort((a, b) => a.avgClv - b.avgClv);
    const maxClv = Math.max(...clvAsc.map((s) => s.avgClv), 1);
    Plotly.newPlot("p3ClvBar", [{
      type: "bar",
      orientation: "h",
      y: clvAsc.map((s) => s.name),
      x: clvAsc.map((s) => s.avgClv),
      text: clvAsc.map((s) => fmtL(s.avgClv)),
      textposition: "outside",
      customdata: clvAsc.map((s) => [s.avgOrders.toFixed(1), s.count]),
      marker: { color: C.indigo },
      hovertemplate: "<b>%{y}</b><br>Avg CLV: ₹%{x:,.0f}<br>Avg Orders: %{customdata[0]}<br>Customers: %{customdata[1]:,}<extra></extra>",
    }], baseLayout(320, false, {
      margin: { l: 78, r: 22, t: 18, b: 42 },
      yaxis: { showgrid: false },
      xaxis: { title: "Avg Lifetime Spend (₹)", range: [0, maxClv * 1.36], gridcolor: "#F1F5F9" },
    }), PLOT_CFG);

    const regRows = M.regMonths.map((rm, i) => ({ rm, cnt: regCounts[i] })).filter((r) => r.cnt > 0);
    Plotly.newPlot("p3RegArea", [{
      type: "scatter",
      mode: "lines",
      fill: "tozeroy",
      x: regRows.map((r) => r.rm),
      y: regRows.map((r) => r.cnt),
      line: { color: C.teal, width: 2.2 },
      fillcolor: "rgba(20, 184, 166, 0.22)",
      hovertemplate: "<b>%{x}</b><br>New Signups: %{y:,}<extra></extra>",
    }], baseLayout(295, false, {
      margin: { l: 44, r: 14, t: 16, b: 46 },
      yaxis: { title: "New Signups", gridcolor: "#F1F5F9" },
    }), PLOT_CFG);

    // India State Bubble Map
    const stAgg = M.states.map((name, i) => ({ name, gmv: 0, orders: 0, coords: M.stateCoords[i] }));
    for (const i of f.fOrders) {
      stAgg[O.st[i]].gmv += O.amt[i];
      stAgg[O.st[i]].orders += 1;
    }
    const top10St = stAgg.filter((s) => s.gmv > 0).sort((a, b) => b.gmv - a.gmv).slice(0, 10);
    if (top10St.length > 0) {
      const maxG = Math.max(...top10St.map((s) => s.gmv / 1e7), 1);
      Plotly.newPlot("p3Map", [{
        type: "scattergeo",
        lat: top10St.map((s) => s.coords[0]),
        lon: top10St.map((s) => s.coords[1]),
        text: top10St.map((s) => `<b>${s.name}</b><br>GMV: ₹${(s.gmv / 1e7).toFixed(2)} Cr<br>Orders: ${fmtInt(s.orders)}`),
        hoverinfo: "text",
        marker: {
          size: top10St.map((s) => Math.max(10, ((s.gmv / 1e7) / maxG) * 32)),
          color: top10St.map((s) => +(s.gmv / 1e7).toFixed(2)),
          colorscale: [[0, "#818CF8"], [0.55, C.indigo], [1, C.saffron]],
          colorbar: { title: "₹ Cr", thickness: 11 },
          line: { color: "#FFFFFF", width: 1 },
        },
      }], {
        paper_bgcolor: C.white,
        margin: { l: 0, r: 0, t: 6, b: 0 },
        height: 295,
        geo: {
          scope: "asia",
          center: { lat: 22.5, lon: 80.0 },
          projection: { scale: 4.3 },
          showland: true, landcolor: "#F1F5F9",
          showcountries: true, countrycolor: "#CBD5E1",
          showsubunits: true, subunitcolor: "#E2E8F0",
        },
      }, PLOT_CFG);
    } else {
      document.getElementById("p3Map").innerHTML = `<div class="empty-warn">No order records for map under current filters.</div>`;
    }

    Plotly.newPlot("p3Age", [{
      type: "histogram",
      x: ages,
      nbinsx: 18,
      marker: { color: C.saffron },
      hovertemplate: "Age %{x}: %{y:,} customers<extra></extra>",
    }], baseLayout(295, false, {
      bargap: 0.08,
      margin: { l: 46, r: 14, t: 16, b: 42 },
      xaxis: { title: "Age (Years)", showgrid: false },
      yaxis: { title: "Customers", gridcolor: "#F1F5F9" },
    }), PLOT_CFG);
  }

  // ── Page 4: Operations ──
  function renderPage4(f) {
    const root = document.getElementById("pageRoot");
    if (f.fOrders.length === 0) {
      root.innerHTML = `<div class="empty-warn">No operational records match the active filters. Click Reset filters above.</div>`;
      return;
    }

    const O = DB.orders;
    const M = DB.meta;
    const totalOrders = f.fOrders.length;
    let delCnt = 0, canCnt = 0, retStatCnt = 0, retRecCnt = 0, shippedOrDone = 0, failPay = 0, delDaysSum = 0, delDaysN = 0;

    const payAgg = M.payments.map((name) => ({ name, txns: 0, failed: 0 }));
    const rrAgg = M.reasons.map((name) => ({ name, count: 0 }));
    const ymCan = M.yms.map((ym) => ({ ym, total: 0, can: 0 }));
    const chAgg = M.channels.map((name) => ({ name, orders: 0, can: 0 }));
    const spAgg = M.partners.map((name) => ({ name, orders: 0, can: 0 }));

    for (const i of f.fOrders) {
      const s = O.ss[i];
      if (s === IDX.delivered) {
        delCnt++;
        if (O.del[i] >= 0) { delDaysSum += O.del[i]; delDaysN++; }
      } else if (s === IDX.cancelled) {
        canCnt++;
      } else if (s === IDX.returned) {
        retStatCnt++;
      }
      if (s === IDX.shipped || s === IDX.delivered || s === IDX.returned) shippedOrDone++;
      if (O.pf[i] === 1) failPay++;
      if (O.rr[i] >= 0) { retRecCnt++; rrAgg[O.rr[i]].count++; }

      const p = payAgg[O.py[i]];
      p.txns++;
      if (O.pf[i] === 1) p.failed++;

      ymCan[O.ym[i]].total++;
      if (s === IDX.cancelled) ymCan[O.ym[i]].can++;

      chAgg[O.ch[i]].orders++;
      if (s === IDX.cancelled) chAgg[O.ch[i]].can++;

      spAgg[O.sp[i]].orders++;
      if (s === IDX.cancelled) spAgg[O.sp[i]].can++;
    }

    const cancelRate = (canCnt / totalOrders) * 100;
    const retStatRate = (retStatCnt / totalOrders) * 100;
    const retPrdRate = delCnt > 0 ? (retRecCnt / delCnt) * 100 : 0;
    const pfr = (failPay / totalOrders) * 100;
    const avgDelDays = delDaysN > 0 ? (delDaysSum / delDaysN) : null;

    root.innerHTML = `
      <div class="kpi-grid-4">
        <div class="kpi-card">
          <div class="kpi-title">Cancellation Rate</div>
          <div class="kpi-val">${cancelRate.toFixed(2)}%</div>
          <div class="kpi-bottom"><span class="kpi-delta ${cancelRate <= 10 ? "good" : "bad"}">${(cancelRate - 10) >= 0 ? "+" : ""}${(cancelRate - 10).toFixed(2)} pp vs 10% target</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Return Rate (Status)</div>
          <div class="kpi-val">${retStatRate.toFixed(2)}%</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">PRD formula: ${retPrdRate.toFixed(1)}% (inflated)</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Payment Failure Rate</div>
          <div class="kpi-val">${pfr.toFixed(2)}%</div>
          <div class="kpi-bottom"><span class="kpi-delta ${pfr <= 2 ? "good" : "bad"}">${(pfr - 2) >= 0 ? "+" : ""}${(pfr - 2).toFixed(2)} pp vs 2% target</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Avg Delivery Time</div>
          <div class="kpi-val">${avgDelDays !== null ? `${avgDelDays.toFixed(1)} days` : "N/A"}</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">${fmtInt(delCnt)} delivered orders</span></div>
        </div>
      </div>

      <div class="grid-3-4-4">
        <div class="card">
          <div class="card-head"><h2 class="card-title">Order Status Funnel</h2></div>
          <div class="plot-box" id="p4Funnel"></div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Payment Method Volume &amp; Failure Rate</h2></div>
          <div class="plot-box" id="p4Pay"></div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Return Reason Analysis</h2></div>
          <div class="plot-box" id="p4RetReason"></div>
        </div>
      </div>

      <div class="grid-4-3-3">
        <div class="card">
          <div class="card-head"><h2 class="card-title">Monthly Cancellation Rate vs 10% Target</h2></div>
          <div class="plot-box" id="p4CanTrend" style="min-height:275px;"></div>
        </div>
        <div class="card">
          <div class="card-head">
            <h2 class="card-title">Cancellation Rate by Channel &amp; Partner</h2>
            <div class="seg-ctrl" id="p4DimCtrl">
              ${["Channel", "Shipping Partner"].map((d) => `<button type="button" class="${STATE.p4Dim === d ? "active" : ""}" data-v="${d}">${d}</button>`).join("")}
            </div>
          </div>
          <div class="plot-box" id="p4DimPlot" style="min-height:255px;"></div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Key Business Insights</h2></div>
          <div class="insights-list">
            <div class="insight-item"><span class="badge red">Systemic Cancels</span>Cancellations average <strong>${cancelRate.toFixed(2)}%</strong> across every channel and shipping partner — pointing to buyer intent/checkout friction rather than one bad courier.</div>
            <div class="insight-item"><span class="badge red">Gateway Leakage</span>All payment methods exceed the <strong>2% failure target</strong> (<strong>${pfr.toFixed(2)}%</strong> overall; Net Banking &amp; Wallet highest ~3.9%).</div>
            <div class="insight-item"><span class="badge green">Returns</span>Status-based return rate (<strong>${retStatRate.toFixed(2)}%</strong>) passes the &lt; 8% benchmark; packaging &amp; warehouse picking fixes address top reasons.</div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("#p4DimCtrl button").forEach((b) => {
      b.addEventListener("click", () => { STATE.p4Dim = b.dataset.v; renderPage4(f); });
    });

    // Funnel
    Plotly.newPlot("p4Funnel", [{
      type: "funnel",
      y: ["1. Orders Placed", "2. Not Cancelled", "3. Dispatched / Fulfilled", "4. Successfully Delivered"],
      x: [totalOrders, totalOrders - canCnt, shippedOrDone, delCnt],
      textinfo: "value+percent initial",
      marker: { color: [C.indigo, C.indigoSoft, C.teal, C.green] },
    }], baseLayout(330, false, { margin: { l: 138, r: 16, t: 18, b: 14 } }), PLOT_CFG);

    // Payment combo
    const payRows = payAgg.filter((p) => p.txns > 0).sort((a, b) => b.txns - a.txns).map((p) => ({
      ...p, rate: +((p.failed / p.txns) * 100).toFixed(2),
    }));
    Plotly.newPlot("p4Pay", [
      {
        type: "bar",
        x: payRows.map((p) => p.name),
        y: payRows.map((p) => p.txns),
        name: "Transactions",
        marker: { color: C.indigo },
      },
      {
        type: "scatter",
        mode: "lines+markers+text",
        x: payRows.map((p) => p.name),
        y: payRows.map((p) => p.rate),
        text: payRows.map((p) => `${p.rate.toFixed(1)}%`),
        textposition: "top center",
        name: "Failure Rate %",
        yaxis: "y2",
        line: { color: C.red, width: 2.5 },
        marker: { color: C.red, size: 7 },
      },
    ], baseLayout(330, true, {
      margin: { l: 48, r: 46, t: 28, b: 56 },
      legend: { orientation: "h", y: 1.12, x: 1, xanchor: "right" },
      xaxis: { tickangle: -25, showgrid: false },
      yaxis: { title: "Transactions", gridcolor: "#F1F5F9" },
      yaxis2: { title: "Failure % (<2%)", overlaying: "y", side: "right", range: [0, 5.8], showgrid: false },
      shapes: [{
        type: "line", xref: "paper", x0: 0, x1: 1, yref: "y2", y0: 2.0, y1: 2.0,
        line: { color: C.green, width: 1.8, dash: "dash" },
      }],
    }), PLOT_CFG);

    // Return Reasons
    const rrRows = rrAgg.filter((r) => r.count > 0).sort((a, b) => b.count - a.count);
    if (rrRows.length > 0) {
      const rrSum = rrRows.reduce((s, r) => s + r.count, 0);
      const maxRr = Math.max(...rrRows.map((r) => r.count), 1);
      Plotly.newPlot("p4RetReason", [{
        type: "bar",
        orientation: "h",
        y: rrRows.map((r) => r.name),
        x: rrRows.map((r) => r.count),
        text: rrRows.map((r) => `${fmtInt(r.count)} (${((r.count / rrSum) * 100).toFixed(1)}%)`),
        textposition: "outside",
        marker: { color: C.saffron },
      }], baseLayout(330, false, {
        margin: { l: 138, r: 22, t: 18, b: 42 },
        yaxis: { autorange: "reversed", showgrid: false },
        xaxis: { title: "Return Count", range: [0, maxRr * 1.42], gridcolor: "#F1F5F9" },
      }), PLOT_CFG);
    } else {
      document.getElementById("p4RetReason").innerHTML = `<div class="empty-warn">No return records match current filters.</div>`;
    }

    // Monthly Cancellation Trend
    const mcRows = ymCan.filter((m) => m.total > 0).map((m) => ({ ym: m.ym, rate: +((m.can / m.total) * 100).toFixed(2) }));
    const maxMc = Math.max(16, ...mcRows.map((m) => m.rate + 1));
    Plotly.newPlot("p4CanTrend", [{
      type: "scatter",
      mode: "lines+markers",
      x: mcRows.map((m) => m.ym),
      y: mcRows.map((m) => m.rate),
      line: { color: C.red, width: 2.5 },
      marker: { color: C.red, size: 6 },
      hovertemplate: "<b>%{x}</b><br>Cancel Rate: %{y:.2f}%<extra></extra>",
    }], baseLayout(275, false, {
      margin: { l: 48, r: 16, t: 18, b: 60 },
      xaxis: { tickangle: -40, showgrid: false, type: "category" },
      yaxis: { title: "Cancel Rate (%)", range: [8, maxMc], gridcolor: "#F1F5F9" },
      shapes: [{
        type: "line", xref: "paper", x0: 0, x1: 1, yref: "y", y0: 10.0, y1: 10.0,
        line: { color: C.green, width: 2, dash: "dash" },
      }],
      annotations: [{
        xref: "paper", x: 0.99, y: 10.0, text: "10% Target", showarrow: false,
        yshift: 10, font: { color: C.green, size: 11 },
      }],
    }), PLOT_CFG);

    // Channel / Shipping Partner
    const dimSrc = (STATE.p4Dim === "Channel" ? chAgg : spAgg).filter((d) => d.orders > 0)
      .map((d) => ({ name: d.name, rate: +((d.can / d.orders) * 100).toFixed(2) }))
      .sort((a, b) => b.rate - a.rate);
    Plotly.newPlot("p4DimPlot", [{
      type: "bar",
      orientation: "h",
      y: dimSrc.map((d) => d.name),
      x: dimSrc.map((d) => d.rate),
      text: dimSrc.map((d) => `${d.rate.toFixed(1)}%`),
      textposition: "outside",
      marker: { color: C.indigo },
    }], baseLayout(255, false, {
      margin: { l: 105, r: 22, t: 14, b: 38 },
      yaxis: { autorange: "reversed", showgrid: false },
      xaxis: { title: "Cancel %", range: [0, 16], gridcolor: "#F1F5F9" },
      shapes: [{
        type: "line", x0: 10.0, x1: 10.0, yref: "paper", y0: 0, y1: 1,
        line: { color: C.red, width: 2, dash: "dash" },
      }],
    }), PLOT_CFG);
  }

  // ── Page 5: Inventory Alert ──
  function renderPage5(f) {
    const root = document.getElementById("pageRoot");
    const INV = DB.inventory;
    const P = DB.products;
    const M = DB.meta;

    const catFiltered = [];
    for (let i = 0; i < INV.p.length; i++) {
      const catIdx = P[INV.p[i]][2];
      if (f.catActive && !STATE.categories.has(catIdx)) continue;
      catFiltered.push(i);
    }
    if (catFiltered.length === 0) {
      root.innerHTML = `<div class="empty-warn">No inventory records match the active category filter.</div>`;
      return;
    }

    const availWh = Array.from(new Set(catFiltered.map((i) => INV.wh[i]))).sort((a, b) => a - b);
    const fInv = STATE.p5Warehouses.size > 0
      ? catFiltered.filter((i) => STATE.p5Warehouses.has(INV.wh[i]))
      : catFiltered;

    let inStock = 0, lowStock = 0, oos = 0, valSum = 0, unitsSum = 0;
    const whMap = M.warehouses.map((name) => ({ name, inStock: 0, low: 0, oos: 0 }));
    const alerts = [];
    const oosNames = [];

    for (const i of fInv) {
      const st = INV.st[i];
      const wh = INV.wh[i];
      const qa = INV.qa[i], rl = INV.rl[i], rq = INV.rq[i];
      valSum += INV.val[i];
      unitsSum += qa;
      if (st === 0) { inStock++; whMap[wh].inStock++; }
      else if (st === 1) { lowStock++; whMap[wh].low++; }
      else { oos++; whMap[wh].oos++; oosNames.push(P[INV.p[i]][1]); }

      if (st === 1 || st === 2) {
        const prod = P[INV.p[i]];
        alerts.push({
          sku: prod[0],
          name: prod[1],
          cat: M.categories[prod[2]],
          wh: M.warehouses[wh],
          status: M.invStatuses[st],
          qa, rl, rq,
          shortfall: Math.max(0, rl - qa),
        });
      }
    }

    alerts.sort((a, b) => a.qa - b.qa || b.shortfall - a.shortfall);
    const totalSku = fInv.length;
    const fillRate = totalSku > 0 ? (inStock / totalSku) * 100 : 0;
    const practicalFill = totalSku > 0 ? ((inStock + lowStock) / totalSku) * 100 : 0;
    const invCr = valSum / 1e7;

    root.innerHTML = `
      <div class="wh-pills" id="whPills">
        <span style="font-size:12px;font-weight:600;color:var(--muted);margin-right:4px;">Filter warehouse hub:</span>
        ${availWh.map((wIdx) => `
          <button type="button" class="wh-pill ${STATE.p5Warehouses.has(wIdx) ? "active" : ""}" data-wh="${wIdx}">
            ${esc(M.warehouses[wIdx])}
          </button>
        `).join("")}
      </div>

      <div class="kpi-grid-4">
        <div class="kpi-card">
          <div class="kpi-title">Fill Rate (In Stock)</div>
          <div class="kpi-val">${fillRate.toFixed(1)}%</div>
          <div class="kpi-bottom"><span class="kpi-delta ${fillRate >= 95 ? "good" : "bad"}">${(fillRate - 95) >= 0 ? "+" : ""}${(fillRate - 95).toFixed(1)} pp vs 95% target</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Practical Availability</div>
          <div class="kpi-val">${practicalFill.toFixed(1)}%</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">In Stock + Low Stock SKUs</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Reorder Alerts</div>
          <div class="kpi-val">${lowStock + oos} SKUs</div>
          <div class="kpi-bottom"><span class="kpi-delta ${oos > 0 ? "bad" : "neutral"}">${lowStock} Low Stock · ${oos} Out of Stock</span></div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">Total Inventory Value</div>
          <div class="kpi-val">${fmtCr(valSum)}</div>
          <div class="kpi-bottom"><span class="kpi-delta neutral">${fmtInt(unitsSum)} sellable units</span></div>
        </div>
      </div>

      <div class="grid-3-3-5">
        <div class="card">
          <div class="card-head"><h2 class="card-title">Fill Rate vs 95% Target</h2></div>
          <div class="plot-box" id="p5Gauge" style="min-height:300px;"></div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Stock Status Summary</h2></div>
          <div class="plot-box" id="p5Status" style="min-height:300px;"></div>
        </div>
        <div class="card">
          <div class="card-head"><h2 class="card-title">Warehouse Stock Distribution (6 Hubs)</h2></div>
          <div class="plot-box" id="p5Wh" style="min-height:300px;"></div>
        </div>
      </div>

      <div class="grid-3-2">
        <div class="card">
          <div class="card-head"><h2 class="card-title">Low Stock &amp; Out of Stock Reorder Action List</h2></div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU ID</th><th>Product</th><th>Category</th><th>Warehouse</th><th>Status</th>
                  <th class="num">Available</th><th class="num">Reorder Lvl</th><th class="num">Reorder Qty</th><th class="num">Shortfall</th>
                </tr>
              </thead>
              <tbody>
                ${alerts.map((a) => `
                  <tr>
                    <td><code>${esc(a.sku)}</code></td>
                    <td>${esc(a.name)}</td>
                    <td>${esc(a.cat)}</td>
                    <td>${esc(a.wh)}</td>
                    <td><span class="status-chip ${a.status === "Out of Stock" ? "oos" : "low"}">${esc(a.status)}</span></td>
                    <td class="num">${fmtInt(a.qa)}</td>
                    <td class="num">${fmtInt(a.rl)}</td>
                    <td class="num">${fmtInt(a.rq)}</td>
                    <td class="num"><strong>${fmtInt(a.shortfall)}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-head"><h2 class="card-title">Key Business Insights</h2></div>
          <div class="insights-list">
            <div class="insight-item"><span class="badge orange">Strict Fill Rate</span><strong>${fillRate.toFixed(1)}%</strong> misses the <strong>&gt; 95% strict target</strong>, though practical availability (including Low Stock) is <strong>${practicalFill.toFixed(1)}%</strong>.</div>
            <div class="insight-item"><span class="badge red">Stockout Alert</span><strong>${oos}</strong> Out-of-Stock SKU(s): <strong>${esc(oosNames.length ? oosNames.join(", ") : "None in current selection")}</strong>.</div>
            <div class="insight-item"><span class="badge blue">Hub Coverage</span>Stock is well balanced across all 6 fulfillment hubs (<code>Mumbai-WH1</code>, <code>Delhi-WH2</code>, <code>Bengaluru-WH3</code>, <code>Hyderabad-WH4</code>, <code>Chennai-WH5</code>, <code>Kolkata-WH6</code>).</div>
            <div class="insight-item"><span class="badge green">Action</span>Trigger automated purchase orders for the <strong>${lowStock}</strong> Low Stock SKUs before they stock out (total stock value: <strong>${invCr.toFixed(2)} Cr</strong>).</div>
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("#whPills .wh-pill").forEach((b) => {
      b.addEventListener("click", () => {
        const w = Number(b.dataset.wh);
        if (STATE.p5Warehouses.has(w)) STATE.p5Warehouses.delete(w);
        else STATE.p5Warehouses.add(w);
        renderPage5(f);
      });
    });

    Plotly.newPlot("p5Gauge", [{
      type: "indicator",
      mode: "gauge+number+delta",
      value: fillRate,
      number: { suffix: "%", valueformat: ".1f" },
      delta: { reference: 95, increasing: { color: C.green }, decreasing: { color: C.red } },
      gauge: {
        axis: { range: [0, 100] },
        bar: { color: C.indigo },
        steps: [
          { range: [0, 80], color: "#FEE2E2" },
          { range: [80, 95], color: "#FEF3C7" },
          { range: [95, 100], color: "#DCFCE7" },
        ],
        threshold: { line: { color: C.red, width: 3 }, thickness: 0.8, value: 95 },
      },
    }], baseLayout(300, false, { margin: { l: 22, r: 22, t: 24, b: 12 } }), PLOT_CFG);

    const stCounts = [
      { label: "In Stock", val: inStock, color: C.green },
      { label: "Low Stock", val: lowStock, color: C.amber },
      { label: "Out of Stock", val: oos, color: C.red },
    ];
    const maxSt = Math.max(...stCounts.map((s) => s.val), 1);
    Plotly.newPlot("p5Status", [{
      type: "bar",
      x: stCounts.map((s) => s.label),
      y: stCounts.map((s) => s.val),
      text: stCounts.map((s) => s.val),
      textposition: "outside",
      marker: { color: stCounts.map((s) => s.color) },
    }], baseLayout(300, false, {
      margin: { l: 44, r: 16, t: 20, b: 36 },
      yaxis: { title: "SKUs", range: [0, maxSt * 1.18], gridcolor: "#F1F5F9" },
    }), PLOT_CFG);

    const activeWhRows = whMap.filter((w) => (w.inStock + w.low + w.oos) > 0);
    Plotly.newPlot("p5Wh", [
      { type: "bar", orientation: "h", name: "In Stock", y: activeWhRows.map((w) => w.name), x: activeWhRows.map((w) => w.inStock), marker: { color: C.green } },
      { type: "bar", orientation: "h", name: "Low Stock", y: activeWhRows.map((w) => w.name), x: activeWhRows.map((w) => w.low), marker: { color: C.amber } },
      { type: "bar", orientation: "h", name: "Out of Stock", y: activeWhRows.map((w) => w.name), x: activeWhRows.map((w) => w.oos), marker: { color: C.red } },
    ], baseLayout(300, true, {
      barmode: "stack",
      margin: { l: 112, r: 16, t: 28, b: 36 },
      legend: { orientation: "h", y: 1.13, x: 1, xanchor: "right" },
      yaxis: { showgrid: false },
      xaxis: { title: "SKUs", gridcolor: "#F1F5F9" },
    }), PLOT_CFG);
  }

  function renderActivePage() {
    const p = PAGES.find((x) => x.id === ACTIVE_PAGE);
    document.getElementById("pageTitle").innerHTML = `${p.icon}<span>${p.title}</span>`;
    document.getElementById("pageSubtitle").textContent = p.subtitle;

    const f = computeFiltered();
    if (ACTIVE_PAGE === "p1") renderPage1(f);
    else if (ACTIVE_PAGE === "p2") renderPage2(f);
    else if (ACTIVE_PAGE === "p3") renderPage3(f);
    else if (ACTIVE_PAGE === "p4") renderPage4(f);
    else renderPage5(f);
  }

  function resetAll() {
    STATE.years = new Set(DB.meta.years.map((_, i) => i));
    STATE.states.clear();
    STATE.categories.clear();
    STATE.segments.clear();
    STATE.payments.clear();
    STATE.statuses.clear();
    STATE.p5Warehouses.clear();
    renderSlicers();
    renderActivePage();
  }

  async function init() {
    renderNav();
    document.getElementById("menuToggle").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });
    document.addEventListener("click", () => {
      document.querySelectorAll(".slicer-menu.open").forEach((m) => m.classList.remove("open"));
    });
    document.getElementById("resetBtn").addEventListener("click", resetAll);

    try {
      const resp = await fetch("data/dashboard_data.json");
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      DB = await resp.json();

      IDX = {
        delivered: DB.meta.statuses.indexOf("Delivered"),
        cancelled: DB.meta.statuses.indexOf("Cancelled"),
        returned: DB.meta.statuses.indexOf("Returned"),
        shipped: DB.meta.statuses.indexOf("Shipped"),
      };
      STATE.years = new Set(DB.meta.years.map((_, i) => i));
      renderSlicers();
      renderActivePage();
    } catch (err) {
      document.getElementById("pageRoot").innerHTML = `
        <div class="empty-warn">Failed to load dashboard data (${esc(err.message)}).</div>
      `;
    }
  }

  init();
})();
