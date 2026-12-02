(() => {
  const b64ToBytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

  async function decryptPayload(enc, pin) {
    const salt = b64ToBytes(enc.salt);
    const iv = b64ToBytes(enc.iv);
    const mac = b64ToBytes(enc.mac);
    const ct = b64ToBytes(enc.ct);

    const baseKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(pin),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const keyBits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations: enc.iter || 100000, hash: "SHA-256" },
      baseKey,
      256
    );

    const hmacKey = await crypto.subtle.importKey(
      "raw",
      keyBits,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const ivAndCt = new Uint8Array(iv.length + ct.length);
    ivAndCt.set(iv, 0);
    ivAndCt.set(ct, iv.length);

    const valid = await crypto.subtle.verify("HMAC", hmacKey, mac, ivAndCt);
    if (!valid) throw new Error("PIN_INVALID");

    const aesKey = await crypto.subtle.importKey("raw", keyBits, "AES-CBC", false, ["decrypt"]);
    const plainBuf = await crypto.subtle.decrypt({ name: "AES-CBC", iv }, aesKey, ct);
    return JSON.parse(new TextDecoder().decode(plainBuf));
  }

  let enteredPin = "";
  let busy = false;
  const pinOverlay = document.getElementById("pinOverlay");
  const pinCard = document.getElementById("pinCard");
  const pinDots = document.querySelectorAll("#pinDots span");
  const pinError = document.getElementById("pinError");
  const pinPad = document.getElementById("pinPad");
  const appShell = document.getElementById("appShell");

  function paintDots() {
    pinDots.forEach((d, idx) => d.classList.toggle("filled", idx < enteredPin.length));
  }

  async function tryUnlock(pin) {
    if (busy) return;
    busy = true;
    pinError.textContent = "Verificando...";
    try {
      const data = await decryptPayload(window.DATOS_SERGIO_CIFRADOS, pin);
      sessionStorage.setItem("sm_pin_ok", pin);
      pinOverlay.classList.add("hidden");
      appShell.classList.remove("hidden");
      initDashboard(data);
    } catch {
      pinError.textContent = "PIN incorrecto";
      pinCard.classList.remove("shake");
      void pinCard.offsetWidth;
      pinCard.classList.add("shake");
      enteredPin = "";
      paintDots();
    } finally {
      busy = false;
    }
  }

  function handleKey(k) {
    if (busy) return;
    pinError.textContent = "";
    if (k === "clear") { enteredPin = ""; paintDots(); return; }
    if (k === "back") { enteredPin = enteredPin.slice(0, -1); paintDots(); return; }
    if (/^\d$/.test(k) && enteredPin.length < 4) {
      enteredPin += k;
      paintDots();
      if (enteredPin.length === 4) tryUnlock(enteredPin);
    }
  }

  pinPad.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn && btn.dataset.k) handleKey(btn.dataset.k);
  });

  window.addEventListener("keydown", (e) => {
    if (pinOverlay.classList.contains("hidden")) return;
    if (/^\d$/.test(e.key)) handleKey(e.key);
    else if (e.key === "Backspace") handleKey("back");
    else if (e.key === "Escape") handleKey("clear");
  });

  const savedPin = sessionStorage.getItem("sm_pin_ok");
  if (savedPin && window.DATOS_SERGIO_CIFRADOS) {
    tryUnlock(savedPin);
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  function initDashboard(data) {
    if (!data) return;

    const btnLock = document.getElementById("btnLock");
    if (btnLock) {
      btnLock.onclick = () => {
        sessionStorage.removeItem("sm_pin_ok");
        location.reload();
      };
    }

  const fmtCOP = (v) =>
    "$" + Math.round(Number(v || 0)).toLocaleString("es-CO");

  const fmtShort = (v) => {
    const n = Number(v || 0);
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return Math.round(n / 1000) + "k";
    return String(Math.round(n));
  };

  const CAT_COLORS = {
    COMPRAS: "#3b82f6",
    FOOD: "#10b981",
    CASA: "#f59e0b",
    "FIJOS MIOS": "#8b5cf6",
    GASOLINA: "#f43f5e",
    MOTO: "#06b6d4",
    AMANTE: "#ec4899"
  };

  let state = {
    period: data.mes_actual || "Diciembre",
    includeAmante: false,
    search: "",
    cat: "ALL",
    met: "ALL"
  };

  const els = {
    syncStamp: document.getElementById("syncStamp"),
    toggleAmante: document.getElementById("toggleAmante"),
    btnExportCsv: document.getElementById("btnExportCsv"),
    periodTabs: document.getElementById("periodTabs"),
    kpiGrid: document.getElementById("kpiGrid"),
    monthlyChart: document.getElementById("monthlyChart"),
    chartModeLabel: document.getElementById("chartModeLabel"),
    catPeriodBadge: document.getElementById("catPeriodBadge"),
    donutChart: document.getElementById("donutChart"),
    categoryBars: document.getElementById("categoryBars"),
    methodsBadge: document.getElementById("methodsBadge"),
    methodsGrid: document.getElementById("methodsGrid"),
    searchInput: document.getElementById("searchInput"),
    filterCat: document.getElementById("filterCat"),
    filterMet: document.getElementById("filterMet"),
    movsBody: document.getElementById("movsBody"),
    tableFooter: document.getElementById("tableFooter"),
    annualBody: document.getElementById("annualBody")
  };

  els.syncStamp.textContent = `Actualizado ${data.ultima_actualizacion}`;

  const getMonthTotal = (m) =>
    state.includeAmante ? m.total_personal + (m.amante || 0) : m.total_personal;

  function getPeriodTotals() {
    const meses = data.resumen_anual_2026 || [];
    if (state.period === "Anual") {
      const agg = { comida: 0, compras: 0, casa: 0, gasolina: 0, fijos: 0, moto: 0, amante: 0, total: 0 };
      meses.forEach((m) => {
        agg.comida += m.comida || 0;
        agg.compras += m.compras || 0;
        agg.casa += m.casa || 0;
        agg.gasolina += m.gasolina || 0;
        agg.fijos += m.fijos || 0;
        agg.moto += m.moto || 0;
        agg.amante += m.amante || 0;
        agg.total += getMonthTotal(m);
      });
      return agg;
    }
    const found = meses.find((m) => m.mes === state.period) || { comida: 0, compras: 0, casa: 0, gasolina: 0, fijos: 0, moto: 0, amante: 0, total_personal: 0 };
    return {
      comida: found.comida || 0,
      compras: found.compras || 0,
      casa: found.casa || 0,
      gasolina: found.gasolina || 0,
      fijos: found.fijos || 0,
      moto: found.moto || 0,
      amante: found.amante || 0,
      total: getMonthTotal(found)
    };
  }

  function renderKPIs() {
    const meses = data.resumen_anual_2026 || [];
    const cur = getPeriodTotals();
    const activeMonths = meses.filter((m) => m.total_personal > 0 && m.mes !== "Diciembre");
    const avgPersonal = activeMonths.length
      ? activeMonths.reduce((a, b) => a + getMonthTotal(b), 0) / activeMonths.length
      : 0;

    const cats = [
      ["COMPRAS", cur.compras],
      ["FOOD", cur.comida],
      ["CASA", cur.casa],
      ["FIJOS MIOS", cur.fijos],
      ["GASOLINA", cur.gasolina],
      ["MOTO", cur.moto]
    ].sort((a, b) => b[1] - a[1]);
    const topCat = cats[0] && cats[0][1] > 0 ? cats[0] : ["—", 0];

    const nov = meses.find((m) => m.mes === "Noviembre");
    const oct = meses.find((m) => m.mes === "Octubre");
    let compText = "Acumulado Ene–Dic 2026";
    let compClass = "";
    if (state.period === "Noviembre" && oct && nov) {
      const diff = nov.total_personal - oct.total_personal;
      const pct = oct.total_personal ? Math.round((diff / oct.total_personal) * 100) : 0;
      compText = `${diff <= 0 ? "↓" : "↑"} ${Math.abs(pct)}% vs Octubre (${fmtCOP(oct.total_personal)})`;
      compClass = diff <= 0 ? "good" : "warn";
    } else if (state.period === "Diciembre" && nov) {
      compText = `Noviembre cerró en ${fmtCOP(nov.total_personal)}`;
      compClass = "good";
    }

    const total2026 = meses.reduce((a, b) => a + getMonthTotal(b), 0);

    els.kpiGrid.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Gasto · ${state.period}</div>
        <div class="kpi-value">${fmtCOP(cur.total)}</div>
        <div class="kpi-sub ${compClass}">${compText}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Promedio Mensual 2026</div>
        <div class="kpi-value">${fmtCOP(avgPersonal)}</div>
        <div class="kpi-sub">Base: ${activeMonths.length} meses cerrados (Ene–Nov)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Categoría Principal</div>
        <div class="kpi-value">${topCat[0]}</div>
        <div class="kpi-sub">${fmtCOP(topCat[1])} (${cur.total ? Math.round((topCat[1] / cur.total) * 100) : 0}%)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Total Acumulado 2026</div>
        <div class="kpi-value">${fmtCOP(total2026)}</div>
        <div class="kpi-sub">${state.includeAmante ? "Incluye aportes a Amante" : "Solo gastos personales"}</div>
      </div>
    `;
  }

  function renderMonthlyChart() {
    const meses = data.resumen_anual_2026 || [];
    const maxVal = Math.max(...meses.map((m) => getMonthTotal(m)), 1);
    els.chartModeLabel.textContent = state.includeAmante ? "Personal + Amante" : "Solo gastos personales";

    els.monthlyChart.innerHTML = meses
      .map((m) => {
        const val = getMonthTotal(m);
        const pct = Math.max(3, Math.round((val / maxVal) * 100));
        const isActive = m.mes === state.period;
        const shortM = m.mes.slice(0, 3);
        return `
          <div class="bar-col ${isActive ? "active" : ""}" data-mes="${m.mes}" title="${m.mes}: ${fmtCOP(val)}">
            <span class="bar-val">${val > 0 ? fmtShort(val) : ""}</span>
            <div class="bar-track">
              <div class="bar-fill" style="height:${val > 0 ? pct : 0}%"></div>
            </div>
            <span class="bar-lbl">${shortM}</span>
          </div>
        `;
      })
      .join("");
  }

  function renderCategoryBreakdown() {
    const cur = getPeriodTotals();
    els.catPeriodBadge.textContent = state.period;

    const items = [
      { name: "COMPRAS", val: cur.compras, color: CAT_COLORS.COMPRAS },
      { name: "FOOD", val: cur.comida, color: CAT_COLORS.FOOD },
      { name: "CASA", val: cur.casa, color: CAT_COLORS.CASA },
      { name: "FIJOS MIOS", val: cur.fijos, color: CAT_COLORS["FIJOS MIOS"] },
      { name: "GASOLINA", val: cur.gasolina, color: CAT_COLORS.GASOLINA },
      { name: "MOTO", val: cur.moto, color: CAT_COLORS.MOTO }
    ];
    if (state.includeAmante && cur.amante > 0) {
      items.push({ name: "AMANTE", val: cur.amante, color: CAT_COLORS.AMANTE });
    }
    items.sort((a, b) => b.val - a.val);

    const total = items.reduce((a, b) => a + b.val, 0);
    const radius = 56;
    const circ = 2 * Math.PI * radius;
    let offset = 0;

    const segments = items
      .filter((i) => i.val > 0)
      .map((i) => {
        const frac = total > 0 ? i.val / total : 0;
        const len = frac * circ;
        const seg = `<circle cx="75" cy="75" r="${radius}" fill="none" stroke="${i.color}" stroke-width="18" stroke-dasharray="${len} ${circ}" stroke-dashoffset="${-offset}" transform="rotate(-90 75 75)" />`;
        offset += len;
        return seg;
      })
      .join("");

    els.donutChart.innerHTML = `
      <svg width="150" height="150" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r="${radius}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="18" />
        ${segments}
      </svg>
      <div class="donut-center">
        <small>Total</small>
        <strong>${fmtShort(total)}</strong>
      </div>
    `;

    els.categoryBars.innerHTML = items
      .filter((i) => i.val > 0)
      .map((i) => {
        const pct = total > 0 ? Math.round((i.val / total) * 100) : 0;
        return `
          <div>
            <div class="cat-row-top">
              <span class="cat-name"><span class="dot" style="background:${i.color}"></span>${i.name}</span>
              <span>${fmtCOP(i.val)} <small style="color:var(--muted)">(${pct}%)</small></span>
            </div>
            <div class="cat-bar-bg">
              <div class="cat-bar-fill" style="width:${pct}%;background:${i.color}"></div>
            </div>
          </div>
        `;
      })
      .join("") || `<p style="color:var(--muted);font-size:0.85rem">Sin gastos registrados en este período.</p>`;
  }

  function getFilteredMovs() {
    const all = data.movimientos || [];
    return all.filter((m) => {
      if (state.period !== "Anual" && m.mes !== state.period) return false;
      if (state.cat !== "ALL" && m.categoria !== state.cat) return false;
      if (state.met !== "ALL" && m.metodo !== state.met) return false;
      if (state.search && !m.descripcion.toLowerCase().includes(state.search.toLowerCase())) return false;
      return true;
    });
  }

  function renderMethods() {
    const movs = (data.movimientos || []).filter((m) => state.period === "Anual" || m.mes === state.period);
    els.methodsBadge.textContent = state.period === "Anual" ? "Nov + Dic detallados" : state.period;
    const map = {};
    let total = 0;
    movs.forEach((m) => {
      map[m.metodo] = (map[m.metodo] || 0) + (m.valor || 0);
      total += m.valor || 0;
    });
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    els.methodsGrid.innerHTML = sorted
      .map(([name, val]) => {
        const pct = total > 0 ? Math.round((val / total) * 100) : 0;
        return `
          <div class="method-pill">
            <div class="m-name">${name}</div>
            <div class="m-val">${fmtCOP(val)}</div>
            <div class="m-pct">${pct}% del período</div>
          </div>
        `;
      })
      .join("") || `<p style="color:var(--muted);font-size:0.85rem">Sin movimientos detallados.</p>`;
  }

  function renderMovsTable() {
    const rows = getFilteredMovs();
    const sum = rows.reduce((a, b) => a + (b.valor || 0), 0);

    els.movsBody.innerHTML = rows
      .map((m) => {
        const c = CAT_COLORS[m.categoria] || "#64748b";
        return `
          <tr>
            <td>${m.fecha || m.mes}</td>
            <td><strong>${m.descripcion}</strong></td>
            <td><span class="pill" style="background:${c}22;color:${c}">${m.categoria}</span></td>
            <td>${m.metodo}</td>
            <td class="num"><strong>${fmtCOP(m.valor)}</strong></td>
          </tr>
        `;
      })
      .join("") || `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:20px">No hay movimientos con estos filtros.</td></tr>`;

    els.tableFooter.innerHTML = `
      <span>Mostrando ${rows.length} registro(s)</span>
      <strong>Total filtrado: ${fmtCOP(sum)}</strong>
    `;
  }

  function renderAnnualTable() {
    const meses = data.resumen_anual_2026 || [];
    els.annualBody.innerHTML = meses
      .map((m) => `
        <tr>
          <td><strong>${m.mes}</strong></td>
          <td class="num">${fmtCOP(m.comida)}</td>
          <td class="num">${fmtCOP(m.compras)}</td>
          <td class="num">${fmtCOP(m.casa)}</td>
          <td class="num">${fmtCOP(m.gasolina)}</td>
          <td class="num">${fmtCOP(m.fijos)}</td>
          <td class="num">${fmtCOP(m.moto)}</td>
          <td class="num"><strong>${fmtCOP(getMonthTotal(m))}</strong></td>
        </tr>
      `)
      .join("");
  }

  function renderAll() {
    renderKPIs();
    renderMonthlyChart();
    renderCategoryBreakdown();
    renderMethods();
    renderMovsTable();
    renderAnnualTable();
  }

  els.periodTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn) return;
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    btn.classList.add("active");
    state.period = btn.dataset.period;
    renderAll();
  });

  els.toggleAmante.addEventListener("change", () => {
    state.includeAmante = els.toggleAmante.checked;
    renderAll();
  });

  els.searchInput.addEventListener("input", () => {
    state.search = els.searchInput.value;
    renderMovsTable();
  });

  els.filterCat.addEventListener("change", () => {
    state.cat = els.filterCat.value;
    renderMovsTable();
  });

  els.filterMet.addEventListener("change", () => {
    state.met = els.filterMet.value;
    renderMovsTable();
  });

  els.btnExportCsv.addEventListener("click", () => {
    const rows = getFilteredMovs();
    const header = ["Mes", "Fecha", "Categoria", "Descripcion", "Metodo", "Valor"];
    const csv = [
      header.join(","),
      ...rows.map((r) => [r.mes, r.fecha, r.categoria, `"${(r.descripcion || "").replace(/"/g, '""')}"`, r.metodo, r.valor].join(","))
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `finanzas_sergio_${state.period.toLowerCase()}.csv`;
    a.click();
  });

  renderAll();
  }
})();
