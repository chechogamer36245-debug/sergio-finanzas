(() => {
  "use strict";

  const BASE_DATA = window.DATOS_SERGIO_PERSONAL;
  if (!BASE_DATA) return;

  // ---------------- SECURITY & SANITIZATION ----------------
  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const sanitizeText = (raw, maxLen = 80) =>
    String(raw ?? "")
      .replace(/[\u0000-\u001F\u007F<>]/g, "")
      .trim()
      .slice(0, maxLen);

  const sanitizeAmount = (raw) => {
    const digits = String(raw ?? "").replace(/[^\d]/g, "");
    const n = Number(digits);
    if (!Number.isFinite(n) || n <= 0 || n > 999999999) return null;
    return Math.round(n);
  };

  // ---------------- LOCAL OPTIMISTIC STORE ----------------
  const LS_KEY_LOCAL_MOVS = "sm_fintech_v2_local_movs";
  const LS_KEY_LOCAL_INCOMES = "sm_fintech_v2_local_incomes";
  const LS_KEY_THEME = "sm_fintech_v2_theme";
  const LS_KEY_PRIVACY = "sm_fintech_v2_privacy";
  const LS_KEY_BLOCK_ORDER = "sm_fintech_v3_block_order";
  const LS_KEY_WALLET_OFFSETS = "sm_fintech_v2_wallet_offsets";
  const LS_KEY_PENDING_ITEMS = "sm_fintech_v2_pending_items";
  const LS_KEY_PENDING_DISMISSED = "sm_fintech_v2_pending_dismissed";
  const DEFAULT_WALLET_OFFSETS = { cash: -446660, transfer: 39920, credit: 729851 }; // Calibrado: Efectivo $1.448.650, Banco $447.520 y Crédito *2451 $1.299.131 (2026-12-31)
  const DEFAULT_PENDING_ITEMS = [
    {
      id: "pend_mercado_batavias_20261226",
      grupo: "Mercado",
      titulo: "4 Batavias",
      costo: 0,
      tipo: "Comprar",
      fecha: "2026-12-26",
      completado: false
    },
    {
      id: "pend_mercado_aguacate_20261226",
      grupo: "Mercado",
      titulo: "1 Aguacate",
      costo: 0,
      tipo: "Comprar",
      fecha: "2026-12-26",
      completado: false
    },
    {
      id: "pend_mercado_arroz_20261226",
      grupo: "Mercado",
      titulo: "3 Lbs de arroz",
      costo: 0,
      tipo: "Comprar",
      fecha: "2026-12-26",
      completado: false
    },
    {
      id: "pend_mercado_frijol_20261226",
      grupo: "Mercado",
      titulo: "1 Lb de frijol",
      costo: 0,
      tipo: "Comprar",
      fecha: "2026-12-26",
      completado: false
    },
    {
      id: "pend_casa_cortina_estudio",
      grupo: "Mejoras de la casa",
      titulo: "Reparar cortina del estudio",
      costo: 0,
      tipo: "Mejorar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_casa_pared_estudio",
      grupo: "Mejoras de la casa",
      titulo: "Arreglar pared del estudio (pintura despegada)",
      costo: 0,
      tipo: "Mejorar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_casa_repintado",
      grupo: "Mejoras de la casa",
      titulo: "Repintado",
      costo: 0,
      tipo: "Mejorar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_casa_marcos_ventanas",
      grupo: "Mejoras de la casa",
      titulo: "Marcos de ventanas",
      costo: 0,
      tipo: "Mejorar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_casa_panetar",
      grupo: "Mejoras de la casa",
      titulo: "Pañetar",
      costo: 0,
      tipo: "Mejorar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_casa_pomos",
      grupo: "Mejoras de la casa",
      titulo: "Mejorar pomos de armarios",
      costo: 0,
      tipo: "Mejorar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_reparar_apple_watch",
      grupo: "Tecnología",
      titulo: "Reparar Apple Watch",
      costo: 0,
      tipo: "Mejorar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_reparar_laptop",
      grupo: "Tecnología",
      titulo: "Reparar pantalla de mi laptop",
      costo: 0,
      tipo: "Mejorar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_proteina",
      grupo: "Personal / Salud",
      titulo: "Proteína",
      costo: 0,
      tipo: "Comprar",
      fecha: "2026-12-29",
      completado: false
    },
    {
      id: "pend_creatina",
      grupo: "Personal / Salud",
      titulo: "Creatina para entrenar",
      costo: 0,
      tipo: "Comprar",
      fecha: "2026-12-25",
      completado: false
    },
    {
      id: "pend_lentes_contacto",
      grupo: "Personal / Salud",
      titulo: "Lentes de contacto",
      costo: 650000,
      tipo: "Comprar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_moto_soldar_maletas",
      grupo: "Moto",
      titulo: "Soldar estructura de las maletas",
      costo: 0,
      tipo: "Mejorar",
      fecha: "2026-12-23",
      completado: false
    },
    {
      id: "pend_impuesto_zontes_350",
      grupo: "Moto",
      titulo: "Impuesto moto Zontes 350 (Enero)",
      costo: 0,
      tipo: "Pagar",
      fecha: "2027-01-01",
      completado: false
    }
  ];
  const PENDING_GROUP_COLORS = {
    "Mercado": "#22C55E",
    "Mejoras de la casa": "#F59E0B",
    "Tecnología": "#3B82F6",
    "Personal / Salud": "#10B981",
    "Moto": "#06B6D4",
    "Otros": "#8B5CF6"
  };
  const DEFAULT_BLOCK_ORDER = ["reciente", "categorias", "flujo", "metodos"];

  function loadDismissedPendingIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LS_KEY_PENDING_DISMISSED) || "[]");
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function addDismissedPendingId(id) {
    try {
      const set = loadDismissedPendingIds();
      set.add(id);
      localStorage.setItem(LS_KEY_PENDING_DISMISSED, JSON.stringify([...set]));
    } catch {}
  }

  function loadPendingItems() {
    const defaultById = new Map(DEFAULT_PENDING_ITEMS.map((d) => [d.id, d]));
    try {
      const raw = localStorage.getItem(LS_KEY_PENDING_ITEMS);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed
            .filter((p) => p && typeof p.id === "string" && typeof p.titulo === "string")
            .map((p) => {
              const def = defaultById.get(p.id);
              if (def) {
                return { ...p, grupo: p.grupo || def.grupo, titulo: p.titulo.replace(/^Casa:\s*/i, "") };
              }
              return { ...p, grupo: p.grupo || "Otros" };
            });
          const existingIds = new Set(valid.map((p) => p.id));
          const dismissed = loadDismissedPendingIds();
          const newDefaults = DEFAULT_PENDING_ITEMS.filter((d) => !existingIds.has(d.id) && !dismissed.has(d.id)).map((d) => ({ ...d }));
          return [...newDefaults, ...valid];
        }
      }
    } catch {}
    return DEFAULT_PENDING_ITEMS.map((item) => ({ ...item }));
  }

  function savePendingItems(list) {
    try {
      localStorage.setItem(LS_KEY_PENDING_ITEMS, JSON.stringify(list));
    } catch {}
  }

  function loadWalletOffsets() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LS_KEY_WALLET_OFFSETS) || "null");
      if (parsed && Number.isFinite(Number(parsed.cash)) && Number.isFinite(Number(parsed.transfer))) {
        return {
          cash: Math.round(Number(parsed.cash)),
          transfer: Math.round(Number(parsed.transfer)),
          credit: Number.isFinite(Number(parsed.credit)) ? Math.round(Number(parsed.credit)) : DEFAULT_WALLET_OFFSETS.credit
        };
      }
    } catch {}
    return { ...DEFAULT_WALLET_OFFSETS };
  }

  function saveWalletOffsets(offsets) {
    try {
      localStorage.setItem(LS_KEY_WALLET_OFFSETS, JSON.stringify(offsets));
    } catch {}
  }

  function loadLocalList(key, field) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((m) => m && typeof m.id === "string" && Number.isFinite(Number(m[field])));
    } catch {
      return [];
    }
  }

  function saveLocalList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      // ignore storage quota errors
    }
  }

  // ---------------- CONSTANTS ----------------
  const CAT_META = {
    FOOD: { label: "Comida", color: "#10B981", annualKey: "comida" },
    COMPRAS: { label: "Compras", color: "#3B82F6", annualKey: "compras" },
    CASA: { label: "Casa", color: "#F59E0B", annualKey: "casa" },
    "FIJOS MIOS": { label: "Fijos", color: "#8B5CF6", annualKey: "fijos" },
    GASOLINA: { label: "Gasolina", color: "#EF4444", annualKey: "gasolina" },
    MOTO: { label: "Moto", color: "#06B6D4", annualKey: "moto" },
    AMANTE: { label: "Amante", color: "#EC4899", annualKey: "amante" }
  };

  const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const MONTHS_SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

  // ---------------- STATE ----------------
  const state = {
    view: "resumen",
    period: BASE_DATA.mes_actual || "Diciembre",
    includeAmante: false,
    privacy: localStorage.getItem(LS_KEY_PRIVACY) === "1",
    theme: localStorage.getItem(LS_KEY_THEME) || "dark",
    search: "",
    cat: "ALL",
    met: "ALL",
    sortAsc: false,
    localMovs: loadLocalList(LS_KEY_LOCAL_MOVS, "valor"),
    localIncomes: loadLocalList(LS_KEY_LOCAL_INCOMES, "cotizacion"),
    walletOffsets: loadWalletOffsets(),
    pendingItems: loadPendingItems(),
    selectedPendingType: "Comprar",
    openPendingGroups: new Set(),
    dataVersion: 1,
    quickType: "gasto",
    selectedQuickCat: "FOOD",
    selectedIncomeStatus: "Pagado",
    incomeSearch: "",
    incomeStatusFilter: "ALL",
    lastUndoAction: null
  };

  // ---------------- MEMOIZATION ENGINE ----------------
  const memoCache = new Map();
  function memoize(key, compute) {
    if (memoCache.has(key)) return memoCache.get(key);
    const val = compute();
    memoCache.set(key, val);
    return val;
  }
  function invalidateMemo() {
    state.dataVersion += 1;
    memoCache.clear();
  }

  // ---------------- FORMATTERS (PRIVACY-AWARE) ----------------
  const fmtCOP = (v) => {
    if (state.privacy) return "••••";
    return "$" + Math.round(Number(v || 0)).toLocaleString("es-CO");
  };

  const fmtShort = (v) => {
    if (state.privacy) return "••";
    const n = Number(v || 0);
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return Math.round(n / 1000) + "k";
    return String(Math.round(n));
  };

  function formatDayLabel(iso, mesFallback) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      return `Sin fecha · ${mesFallback || ""}`.trim();
    }
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return `${DAYS[dt.getDay()]} ${d} ${MONTHS_SHORT[m - 1]} ${y}`;
  }

  function formatShortDate(iso, mesFallback) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return (mesFallback || "—").slice(0, 3);
    const [, m, d] = iso.split("-").map(Number);
    return `${String(d).padStart(2, "0")} ${MONTHS_SHORT[m - 1]}`;
  }

  // ---------------- MEMOIZED SELECTORS ----------------
  function getMergedData() {
    return memoize(`merged_${state.dataVersion}`, () => {
      const annual = (BASE_DATA.resumen_anual_2026 || []).map((m) => ({ ...m }));
      const allMovs = [...state.localMovs, ...(BASE_DATA.movimientos || [])];

      // Optimistically apply local movements to current month's annual summary
      state.localMovs.forEach((lm) => {
        const targetMonth = annual.find((m) => m.mes === lm.mes);
        if (!targetMonth) return;
        const meta = CAT_META[lm.categoria];
        if (meta && meta.annualKey && typeof targetMonth[meta.annualKey] === "number") {
          targetMonth[meta.annualKey] += lm.valor;
        }
        targetMonth.total_personal += lm.valor;
        targetMonth.total += lm.valor;
      });

      return { annual, allMovs, allIncomes: [...state.localIncomes, ...(BASE_DATA.ingresos || [])] };
    });
  }

  function getMonthTotal(m) {
    return state.includeAmante ? m.total_personal + (m.amante || 0) : m.total_personal;
  }

  function getAnalytics() {
    const key = `analytics_${state.dataVersion}_${state.period}_${state.includeAmante}`;
    return memoize(key, () => {
      const { annual, allMovs } = getMergedData();
      let totals = { comida: 0, compras: 0, casa: 0, gasolina: 0, fijos: 0, moto: 0, amante: 0, total: 0 };

      if (state.period === "Anual") {
        annual.forEach((m) => {
          totals.comida += m.comida || 0;
          totals.compras += m.compras || 0;
          totals.casa += m.casa || 0;
          totals.gasolina += m.gasolina || 0;
          totals.fijos += m.fijos || 0;
          totals.moto += m.moto || 0;
          totals.amante += m.amante || 0;
          totals.total += getMonthTotal(m);
        });
      } else {
        const found = annual.find((m) => m.mes === state.period);
        if (found) {
          totals = {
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
      }

      const closedMonths = annual.filter((m) => m.total_personal > 0 && m.mes !== "Diciembre");
      const avgMonthly = closedMonths.length
        ? closedMonths.reduce((acc, m) => acc + getMonthTotal(m), 0) / closedMonths.length
        : 0;
      const total2026 = annual.reduce((acc, m) => acc + getMonthTotal(m), 0);

      const periodMovs = allMovs.filter((m) => state.period === "Anual" || m.mes === state.period);
      const methodMap = {};
      let methodTotal = 0;
      periodMovs.forEach((m) => {
        const k = m.metodo || "Sin método";
        if (!methodMap[k]) methodMap[k] = { val: 0, count: 0 };
        methodMap[k].val += m.valor || 0;
        methodMap[k].count += 1;
        methodTotal += m.valor || 0;
      });
      const methods = Object.entries(methodMap).sort((a, b) => b[1].val - a[1].val);

      const { allIncomes } = getMergedData();
      let incomePaid = 0;
      let incomePending = 0;
      allIncomes.forEach((inc) => {
        const val = Number(inc.cotizacion || 0);
        if ((inc.estado || "").toLowerCase() === "pendiente") incomePending += val;
        else incomePaid += val;
      });
      const incomeTotal = incomePaid + incomePending;

      // Liquid wallet breakdown (Efectivo vs Transferencia / Bancos) for current month (Diciembre)
      const dicMovs = allMovs.filter((m) => m.mes === (BASE_DATA.mes_actual || "Diciembre"));
      let cashIn = 0;
      let cashOut = 0;
      let transferIn = 0;
      let transferOut = 0;
      let creditOut = 0;

      const isCash = (met) => (met || "").trim().toLowerCase() === "efectivo";
      const isCredit = (met) => {
        const s = (met || "").trim().toLowerCase();
        return s === "crédito" || s === "credito" || s.includes("crédito") || s.includes("credito");
      };

      allIncomes.forEach((inc) => {
        if ((inc.estado || "").toLowerCase() === "pendiente") return;
        const val = Number(inc.cotizacion || 0);
        if (isCash(inc.metodo)) cashIn += val;
        else transferIn += val;
      });

      dicMovs.forEach((m) => {
        const val = Number(m.valor || 0);
        if (isCash(m.metodo)) cashOut += val;
        else if (isCredit(m.metodo)) creditOut += val;
        else transferOut += val;
      });

      const autoCash = cashIn - cashOut;
      const autoTransfer = transferIn - transferOut;
      const wallet = {
        cashIn,
        cashOut,
        transferIn,
        transferOut,
        creditOut,
        autoCash,
        autoTransfer,
        cash: autoCash + (state.walletOffsets.cash || 0),
        transfer: autoTransfer + (state.walletOffsets.transfer || 0),
        creditDebt: creditOut + (state.walletOffsets.credit || 0),
        hasManualOffset: (state.walletOffsets.cash || 0) !== 0 || (state.walletOffsets.transfer || 0) !== 0
      };
      wallet.total = wallet.cash + wallet.transfer;

      return { annual, totals, avgMonthly, closedCount: closedMonths.length, total2026, periodMovs, methods, methodTotal, allIncomes, incomeTotal, incomePaid, incomePending, wallet };
    });
  }

  function getFilteredSortedMovs() {
    const key = `movs_${state.dataVersion}_${state.period}_${state.cat}_${state.met}_${state.search}_${state.sortAsc}`;
    return memoize(key, () => {
      const { periodMovs } = getAnalytics();
      const q = state.search.toLowerCase();
      const filtered = periodMovs.filter((m) => {
        if (state.cat !== "ALL" && m.categoria !== state.cat) return false;
        if (state.met !== "ALL" && m.metodo !== state.met) return false;
        if (q && !(m.descripcion || "").toLowerCase().includes(q)) return false;
        return true;
      });
      const mesRank = { Diciembre: 12, Noviembre: 11 };
      return filtered.slice().sort((a, b) => {
        const da = a.fecha || "";
        const db = b.fecha || "";
        if (da && db) return state.sortAsc ? da.localeCompare(db) : db.localeCompare(da);
        if (da && !db) return -1;
        if (!da && db) return 1;
        return (mesRank[b.mes] || 0) - (mesRank[a.mes] || 0);
      });
    });
  }

  // ---------------- VIRTUALIZED TIMELINE ----------------
  const VIRTUAL_HEADER_H = 44;
  const VIRTUAL_ROW_H = 56;
  let virtualFlatItems = [];

  function buildVirtualItems(rows) {
    const groups = new Map();
    const order = [];
    rows.forEach((m) => {
      const key = m.fecha ? m.fecha : `NO_DATE_${m.mes}`;
      if (!groups.has(key)) {
        const g = { key, fecha: m.fecha, mes: m.mes, items: [], subtotal: 0 };
        groups.set(key, g);
        order.push(g);
      }
      const g = groups.get(key);
      g.items.push(m);
      g.subtotal += m.valor || 0;
    });

    const flat = [];
    let offset = 0;
    order.forEach((g) => {
      flat.push({
        type: "header",
        top: offset,
        height: VIRTUAL_HEADER_H,
        label: formatDayLabel(g.fecha, g.mes),
        count: g.items.length,
        subtotal: g.subtotal
      });
      offset += VIRTUAL_HEADER_H;
      g.items.forEach((item) => {
        flat.push({ type: "row", top: offset, height: VIRTUAL_ROW_H, item });
        offset += VIRTUAL_ROW_H;
      });
    });

    return { flat, totalHeight: offset };
  }

  // ---------------- DOM REFERENCES ----------------
  const els = {
    metaThemeColor: document.getElementById("metaThemeColor"),
    syncMeta: document.getElementById("syncMeta"),
    btnPrivacy: document.getElementById("btnPrivacy"),
    iconEyeOpen: document.getElementById("iconEyeOpen"),
    iconEyeOff: document.getElementById("iconEyeOff"),
    btnTheme: document.getElementById("btnTheme"),
    iconSun: document.getElementById("iconSun"),
    iconMoon: document.getElementById("iconMoon"),
    btnOpenQuickAdd: document.getElementById("btnOpenQuickAdd"),
    toggleAmante: document.getElementById("toggleAmante"),
    btnExportCsv: document.getElementById("btnExportCsv"),
    heroLabel: document.getElementById("heroLabel"),
    heroAmount: document.getElementById("heroAmount"),
    heroMeta: document.getElementById("heroMeta"),
    subKpis: document.getElementById("subKpis"),
    chartSub: document.getElementById("chartSub"),
    chartPeak: document.getElementById("chartPeak"),
    monthlyChart: document.getElementById("monthlyChart"),
    catSub: document.getElementById("catSub"),
    categoryList: document.getElementById("categoryList"),
    methodsSub: document.getElementById("methodsSub"),
    methodsList: document.getElementById("methodsList"),
    recentFeed: document.getElementById("recentFeed"),
    btnGoMovs: document.getElementById("btnGoMovs"),
    searchInput: document.getElementById("searchInput"),
    filterCat: document.getElementById("filterCat"),
    filterMet: document.getElementById("filterMet"),
    btnSortOrder: document.getElementById("btnSortOrder"),
    sortLabel: document.getElementById("sortLabel"),
    listSummary: document.getElementById("listSummary"),
    virtualViewport: document.getElementById("virtualViewport"),
    virtualSpacer: document.getElementById("virtualSpacer"),
    virtualContent: document.getElementById("virtualContent"),
    emptyStateContainer: document.getElementById("emptyStateContainer"),
    annualBody: document.getElementById("annualBody"),
    annualFoot: document.getElementById("annualFoot"),
    quickAddModal: document.getElementById("quickAddModal"),
    btnCloseModal: document.getElementById("btnCloseModal"),
    quickAddForm: document.getElementById("quickAddForm"),
    quickTypeToggle: document.getElementById("quickTypeToggle"),
    gastoFields: document.getElementById("gastoFields"),
    ingresoFields: document.getElementById("ingresoFields"),
    incomeStatusPicker: document.getElementById("incomeStatusPicker"),
    btnSubmitQuick: document.getElementById("btnSubmitQuick"),
    incomeKpis: document.getElementById("incomeKpis"),
    incomeList: document.getElementById("incomeList"),
    btnAddIncomeDirect: document.getElementById("btnAddIncomeDirect"),
    searchIncome: document.getElementById("searchIncome"),
    filterIncomeStatus: document.getElementById("filterIncomeStatus"),
    inputAmount: document.getElementById("inputAmount"),
    catPicker: document.getElementById("catPicker"),
    inputDesc: document.getElementById("inputDesc"),
    inputMethod: document.getElementById("inputMethod"),
    formError: document.getElementById("formError"),
    toast: document.getElementById("toast"),
    toastText: document.getElementById("toastText"),
    toastUndo: document.getElementById("toastUndo"),
    dashboardBlocks: document.getElementById("dashboardBlocks"),
    btnToggleReorder: document.getElementById("btnToggleReorder"),
    btnResetOrder: document.getElementById("btnResetOrder"),
    walletSub: document.getElementById("walletSub"),
    walletGrid: document.getElementById("walletGrid"),
    walletFooter: document.getElementById("walletFooter"),
    btnAdjustWallet: document.getElementById("btnAdjustWallet"),
    walletModal: document.getElementById("walletModal"),
    btnCloseWalletModal: document.getElementById("btnCloseWalletModal"),
    walletForm: document.getElementById("walletForm"),
    inputWalletCash: document.getElementById("inputWalletCash"),
    inputWalletTransfer: document.getElementById("inputWalletTransfer"),
    btnResetWallet: document.getElementById("btnResetWallet"),
    pendingKpis: document.getElementById("pendingKpis"),
    pendingSub: document.getElementById("pendingSub"),
    pendingList: document.getElementById("pendingList"),
    btnAddPending: document.getElementById("btnAddPending"),
    pendingModal: document.getElementById("pendingModal"),
    btnClosePendingModal: document.getElementById("btnClosePendingModal"),
    pendingForm: document.getElementById("pendingForm"),
    pendingTypeToggle: document.getElementById("pendingTypeToggle"),
    inputPendingGroup: document.getElementById("inputPendingGroup"),
    inputPendingTitle: document.getElementById("inputPendingTitle"),
    inputPendingCost: document.getElementById("inputPendingCost"),
    pendingFormError: document.getElementById("pendingFormError")
  };

  // ---------------- REORDERABLE DASHBOARD BLOCKS ----------------
  let blockOrder = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_KEY_BLOCK_ORDER) || "null");
      if (Array.isArray(saved) && saved.length === DEFAULT_BLOCK_ORDER.length) return saved;
    } catch {}
    return [...DEFAULT_BLOCK_ORDER];
  })();
  let reorderMode = false;

  function applyBlockOrder() {
    if (!els.dashboardBlocks) return;
    blockOrder.forEach((key) => {
      const node = els.dashboardBlocks.querySelector(`[data-block="${key}"]`);
      if (node) els.dashboardBlocks.appendChild(node);
    });
  }

  if (els.btnToggleReorder && els.dashboardBlocks) {
    els.btnToggleReorder.addEventListener("click", () => {
      reorderMode = !reorderMode;
      els.dashboardBlocks.classList.toggle("reordering", reorderMode);
      els.dashboardBlocks.querySelectorAll(".reorder-ctrls").forEach((el) =>
        el.classList.toggle("hidden", !reorderMode)
      );
      els.btnResetOrder.classList.toggle("hidden", !reorderMode);
      els.btnToggleReorder.textContent = reorderMode ? "Listo" : "Reorganizar";
    });

    els.btnResetOrder.addEventListener("click", () => {
      blockOrder = [...DEFAULT_BLOCK_ORDER];
      localStorage.setItem(LS_KEY_BLOCK_ORDER, JSON.stringify(blockOrder));
      applyBlockOrder();
      showToast("Orden predeterminado restaurado");
    });

    els.dashboardBlocks.addEventListener("click", (e) => {
      const btn = e.target.closest(".move-btn");
      if (!btn) return;
      const card = btn.closest(".dash-block");
      if (!card) return;
      const key = card.dataset.block;
      const idx = blockOrder.indexOf(key);
      if (idx === -1) return;
      const dir = btn.dataset.move === "up" ? -1 : 1;
      const next = idx + dir;
      if (next < 0 || next >= blockOrder.length) return;
      [blockOrder[idx], blockOrder[next]] = [blockOrder[next], blockOrder[idx]];
      localStorage.setItem(LS_KEY_BLOCK_ORDER, JSON.stringify(blockOrder));
      applyBlockOrder();
    });
  }

  // ---------------- THEME & PRIVACY ----------------
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const isDark = state.theme === "dark";
    els.iconSun.classList.toggle("hidden", !isDark);
    els.iconMoon.classList.toggle("hidden", isDark);
    if (els.metaThemeColor) els.metaThemeColor.setAttribute("content", isDark ? "#0B0B0C" : "#FFFFFF");
    localStorage.setItem(LS_KEY_THEME, state.theme);
  }

  function applyPrivacyUI() {
    els.btnPrivacy.setAttribute("aria-pressed", String(state.privacy));
    els.iconEyeOpen.classList.toggle("hidden", state.privacy);
    els.iconEyeOff.classList.toggle("hidden", !state.privacy);
    localStorage.setItem(LS_KEY_PRIVACY, state.privacy ? "1" : "0");
  }

  // ---------------- TOAST WITH UNDO ----------------
  let toastTimer = null;
  function showToast(message, undoFn) {
    clearTimeout(toastTimer);
    els.toastText.textContent = message;
    state.lastUndoAction = typeof undoFn === "function" ? undoFn : null;
    els.toastUndo.classList.toggle("hidden", !state.lastUndoAction);
    els.toast.classList.remove("hidden");
    toastTimer = setTimeout(() => {
      els.toast.classList.add("hidden");
      state.lastUndoAction = null;
    }, 5500);
  }

  // ---------------- RENDERERS ----------------
  function renderSummary() {
    const { annual, totals, avgMonthly, closedCount, total2026, periodMovs, methods, methodTotal, incomeTotal, wallet } = getAnalytics();
    els.syncMeta.textContent = `Actualizado ${BASE_DATA.ultima_actualizacion || ""}`;

    // Render Dinero Actual (Efectivo & Transferencia)
    if (els.walletGrid && els.walletFooter) {
      const fmtSigned = (v) => {
        if (state.privacy) return "••••";
        const n = Math.round(Number(v || 0));
        return (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString("es-CO");
      };
      const posCash = Math.max(0, wallet.cash);
      const posTransfer = Math.max(0, wallet.transfer);
      const posSum = posCash + posTransfer;
      const cashPct = posSum > 0 ? Math.round((posCash / posSum) * 100) : 0;
      const transferPct = posSum > 0 ? 100 - cashPct : 0;

      if (els.walletSub) {
        els.walletSub.textContent = wallet.hasManualOffset
          ? "Con ajuste manual · Se actualiza con tus movimientos"
          : "Cálculo automático · Ingresos pagados menos egresos";
      }

      els.walletGrid.innerHTML = `
        <div class="wallet-box">
          <div class="wallet-box-head">
            <span class="wallet-title">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="6" width="20" height="12" rx="2"></rect>
                <circle cx="12" cy="12" r="2.5"></circle>
                <path d="M6 12h.01M18 12h.01"></path>
              </svg>
              Efectivo
            </span>
            <span class="wallet-pct tabular">${state.privacy ? "••%" : cashPct + "%"}</span>
          </div>
          <div class="wallet-amount tabular ${!state.privacy && wallet.cash < 0 ? "val-neg" : ""}">${fmtSigned(wallet.cash)}</div>
          <div class="wallet-bar"><div class="wallet-bar-fill" style="width:${cashPct}%;background:#10B981"></div></div>
          <div class="wallet-meta tabular">
            <span>Entradas ${fmtCOP(wallet.cashIn)}</span>
            <span>Salidas ${fmtCOP(wallet.cashOut)}</span>
          </div>
        </div>

        <div class="wallet-box">
          <div class="wallet-box-head">
            <span class="wallet-title">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                <line x1="2" y1="10" x2="22" y2="10"></line>
              </svg>
              Transferencia · Bancos
            </span>
            <span class="wallet-pct tabular">${state.privacy ? "••%" : transferPct + "%"}</span>
          </div>
          <div class="wallet-amount tabular ${!state.privacy && wallet.transfer < 0 ? "val-neg" : ""}">${fmtSigned(wallet.transfer)}</div>
          <div class="wallet-bar"><div class="wallet-bar-fill" style="width:${transferPct}%;background:#3B82F6"></div></div>
          <div class="wallet-meta tabular">
            <span>Entradas ${fmtCOP(wallet.transferIn)}</span>
            <span>Salidas ${fmtCOP(wallet.transferOut)}</span>
          </div>
        </div>
      `;

      els.walletFooter.innerHTML = `
        <div>
          <span class="wallet-total-label">Total líquido actual:</span>
          <span class="wallet-total-val tabular ${!state.privacy && wallet.total > 0 ? "val-pos" : !state.privacy && wallet.total < 0 ? "val-neg" : ""}">${fmtSigned(wallet.total)}</span>
        </div>
        <div class="wallet-credit-note tabular">Deuda Tarjeta Crédito (*2451): ${fmtCOP(wallet.creditDebt)}</div>
      `;
    }

    const nov = annual.find((m) => m.mes === "Noviembre");
    const oct = annual.find((m) => m.mes === "Octubre");
    els.heroMeta.className = "hero-meta";
    els.heroAmount.classList.remove("val-pos", "val-neg");

    const cats = [
      ["FOOD", totals.comida],
      ["COMPRAS", totals.compras],
      ["CASA", totals.casa],
      ["FIJOS MIOS", totals.fijos],
      ["GASOLINA", totals.gasolina],
      ["MOTO", totals.moto]
    ].sort((a, b) => b[1] - a[1]);
    const topCat = cats[0] && cats[0][1] > 0 ? cats[0] : null;

    if (state.period === "Diciembre") {
      const net = incomeTotal - totals.total;
      const sign = net > 0 ? "+" : net < 0 ? "-" : "";
      els.heroLabel.textContent = "Saldo disponible · Diciembre 2026";
      els.heroAmount.textContent = state.privacy ? "••••" : `${sign}${fmtCOP(Math.abs(net))}`;
      if (!state.privacy) {
        if (net > 0) els.heroAmount.classList.add("val-pos");
        else if (net < 0) els.heroAmount.classList.add("val-neg");
      }
      els.heroMeta.textContent = `Ingresos ${fmtCOP(incomeTotal)} − Egresos ${fmtCOP(totals.total)}`;
      els.subKpis.innerHTML = `
        <article class="mini-kpi">
          <div class="card-label">Ingresos (Dic)</div>
          <div class="mini-kpi-val tabular val-pos">${fmtCOP(incomeTotal)}</div>
          <div class="mini-kpi-sub">Total recibido</div>
        </article>
        <article class="mini-kpi">
          <div class="card-label">Egresos (Dic)</div>
          <div class="mini-kpi-val tabular">${fmtCOP(totals.total)}</div>
          <div class="mini-kpi-sub">${periodMovs.length} gastos descontados</div>
        </article>
        <article class="mini-kpi">
          <div class="card-label">Mayor categoría</div>
          <div class="mini-kpi-val">${topCat ? escapeHtml(CAT_META[topCat[0]].label) : "—"}</div>
          <div class="mini-kpi-sub tabular">${topCat ? `${fmtCOP(topCat[1])} (${totals.total ? Math.round((topCat[1] / totals.total) * 100) : 0}%)` : "Sin datos"}</div>
        </article>
      `;
    } else {
      els.heroLabel.textContent = state.period === "Anual" ? "Gasto total · Todo 2026" : `Gasto total · ${state.period} 2026`;
      els.heroAmount.textContent = fmtCOP(totals.total);
      if (state.period === "Noviembre" && oct && nov) {
        const diff = nov.total_personal - oct.total_personal;
        const pct = oct.total_personal ? Math.round((diff / oct.total_personal) * 100) : 0;
        els.heroMeta.textContent = `${diff <= 0 ? "" : "+"}${pct}% frente a octubre (${fmtCOP(oct.total_personal)})`;
        els.heroMeta.classList.add(diff <= 0 ? "good" : "warn");
      } else {
        els.heroMeta.textContent = state.includeAmante ? "Incluye aportes a Restaurante Amante" : "Solo gastos personales";
      }
      els.subKpis.innerHTML = `
        <article class="mini-kpi">
          <div class="card-label">Promedio mensual</div>
          <div class="mini-kpi-val tabular">${fmtCOP(avgMonthly)}</div>
          <div class="mini-kpi-sub">${closedCount} meses cerrados</div>
        </article>
        <article class="mini-kpi">
          <div class="card-label">Mayor categoría</div>
          <div class="mini-kpi-val">${topCat ? escapeHtml(CAT_META[topCat[0]].label) : "—"}</div>
          <div class="mini-kpi-sub tabular">${topCat ? `${fmtCOP(topCat[1])} (${totals.total ? Math.round((topCat[1] / totals.total) * 100) : 0}%)` : "Sin datos"}</div>
        </article>
        <article class="mini-kpi">
          <div class="card-label">Acumulado 2026</div>
          <div class="mini-kpi-val tabular">${fmtCOP(total2026)}</div>
          <div class="mini-kpi-sub">${periodMovs.length} registros en vista</div>
        </article>
      `;
    }

    // Monthly Flat Bars
    const maxVal = Math.max(...annual.map((m) => getMonthTotal(m)), 1);
    const peak = annual.reduce((best, m) => (getMonthTotal(m) > getMonthTotal(best) ? m : best), annual[0]);
    els.chartSub.textContent = state.includeAmante ? "Personal + aportes Amante" : "Solo gastos personales";
    els.chartPeak.textContent = peak ? `Máx: ${peak.mes} (${fmtShort(getMonthTotal(peak))})` : "";

    els.monthlyChart.innerHTML = annual
      .map((m) => {
        const val = getMonthTotal(m);
        const pct = val > 0 ? Math.max(4, Math.round((val / maxVal) * 100)) : 0;
        const active = m.mes === state.period;
        return `
          <div class="bar-col ${active ? "active" : ""}" data-mes="${escapeHtml(m.mes)}" title="${escapeHtml(m.mes)}: ${fmtCOP(val)}">
            <span class="bar-num tabular">${val > 0 ? fmtShort(val) : ""}</span>
            <div class="bar-rail"><div class="bar-fill" style="height:${pct}%"></div></div>
            <span class="bar-lbl">${escapeHtml(m.mes.slice(0, 3))}</span>
          </div>
        `;
      })
      .join("");

    // Category Micro-Bars
    els.catSub.textContent = state.period === "Anual" ? "Todo 2026" : `${state.period} 2026`;
    const activeCats = cats.filter((c) => c[1] > 0);
    if (state.includeAmante && totals.amante > 0) activeCats.push(["AMANTE", totals.amante]);

    if (activeCats.length === 0) {
      els.categoryList.innerHTML = `<div class="empty-state"><h3>Sin gastos en este período</h3><p>Registra tu primer movimiento en 3 toques.</p><button type="button" class="btn-primary" data-action="quick-add">Nuevo movimiento</button></div>`;
    } else {
      const catSum = activeCats.reduce((acc, c) => acc + c[1], 0);
      els.categoryList.innerHTML = activeCats
        .map(([k, val]) => {
          const pct = catSum > 0 ? Math.round((val / catSum) * 100) : 0;
          const meta = CAT_META[k] || { label: k, color: "#6B7280" };
          return `
            <div>
              <div class="micro-row-head">
                <span class="micro-name"><span class="cat-dot" style="background:${meta.color}"></span>${escapeHtml(meta.label)}</span>
                <span class="micro-amt tabular">${fmtCOP(val)}<span class="micro-pct">${pct}%</span></span>
              </div>
              <div class="micro-track"><div class="micro-fill" style="width:${pct}%;background:${meta.color}"></div></div>
            </div>
          `;
        })
        .join("");
    }

    // Payment Methods
    els.methodsSub.textContent = state.period === "Anual" ? "Noviembre y diciembre" : `${state.period} 2026`;
    if (methods.length === 0) {
      els.methodsList.innerHTML = `<p class="muted">Sin métodos registrados.</p>`;
    } else {
      els.methodsList.innerHTML = methods
        .map(([name, info]) => {
          const pct = methodTotal > 0 ? Math.round((info.val / methodTotal) * 100) : 0;
          return `
            <div class="method-item">
              <div>
                <div class="method-name">${escapeHtml(name)}</div>
                <div class="method-meta">${info.count} ${info.count === 1 ? "movimiento" : "movimientos"} · ${pct}%</div>
              </div>
              <div class="method-val tabular">${fmtCOP(info.val)}</div>
            </div>
          `;
        })
        .join("");
    }

    // Recent 6 chronological
    const prevAsc = state.sortAsc;
    state.sortAsc = false;
    const recent = periodMovs
      .slice()
      .sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""))
      .slice(0, 6);
    state.sortAsc = prevAsc;

    if (recent.length === 0) {
      els.recentFeed.innerHTML = `<div class="empty-state"><h3>Sin movimientos recientes</h3><p>Agrega un gasto o envíalo por Telegram.</p><button type="button" class="btn-primary" data-action="quick-add">Registrar gasto</button></div>`;
    } else {
      els.recentFeed.innerHTML = recent
        .map((m) => {
          const meta = CAT_META[m.categoria] || { label: m.categoria };
          return `
            <div class="recent-item">
              <span class="recent-date tabular">${escapeHtml(formatShortDate(m.fecha, m.mes))}</span>
              <div>
                <div class="recent-desc">${escapeHtml(m.descripcion)}</div>
                <div class="recent-sub">${escapeHtml(meta.label)} · ${escapeHtml(m.metodo)}</div>
              </div>
              <span class="recent-amt tabular">${fmtCOP(m.valor)}</span>
            </div>
          `;
        })
        .join("");
    }
  }

  function renderVirtualSlice() {
    const vp = els.virtualViewport;
    if (!vp || virtualFlatItems.length === 0) return;

    const scrollTop = vp.scrollTop;
    const vpHeight = vp.clientHeight || 540;
    const overscan = 280;
    const minY = Math.max(0, scrollTop - overscan);
    const maxY = scrollTop + vpHeight + overscan;

    const visible = virtualFlatItems.filter((it) => it.top + it.height >= minY && it.top <= maxY);
    if (visible.length === 0) {
      els.virtualContent.innerHTML = "";
      return;
    }

    els.virtualContent.style.transform = `translateY(${visible[0].top}px)`;
    els.virtualContent.innerHTML = visible
      .map((it) => {
        if (it.type === "header") {
          return `
            <div class="v-day-header">
              <span class="v-day-left"><span class="v-day-dot"></span>${escapeHtml(it.label)} <span class="muted">(${it.count})</span></span>
              <span class="tabular">${fmtCOP(it.subtotal)}</span>
            </div>
          `;
        }
        const m = it.item;
        const meta = CAT_META[m.categoria] || { label: m.categoria, color: "#6B7280" };
        const localTag = m.isLocal ? " · Local" : "";
        return `
          <div class="v-tx-row">
            <div>
              <div class="v-tx-desc">${escapeHtml(m.descripcion)}</div>
              <div class="v-tx-meta">
                <span class="cat-dot" style="background:${meta.color}"></span>
                <span>${escapeHtml(meta.label)}</span>
                <span>·</span>
                <span>${escapeHtml(m.metodo)}${localTag}</span>
              </div>
            </div>
            <div class="v-tx-amt tabular">${fmtCOP(m.valor)}</div>
          </div>
        `;
      })
      .join("");
  }

  function renderMovimientos() {
    const rows = getFilteredSortedMovs();
    const sum = rows.reduce((acc, m) => acc + (m.valor || 0), 0);
    els.listSummary.innerHTML = `
      <span>${rows.length} ${rows.length === 1 ? "movimiento" : "movimientos"}</span>
      <strong class="tabular">${fmtCOP(sum)}</strong>
    `;

    if (rows.length === 0) {
      els.virtualViewport.classList.add("hidden");
      els.emptyStateContainer.classList.remove("hidden");
      const hasFilters = state.search || state.cat !== "ALL" || state.met !== "ALL";
      els.emptyStateContainer.innerHTML = `
        <div class="empty-state">
          <h3>${hasFilters ? "Sin coincidencias" : "Aún no hay movimientos"}</h3>
          <p>${hasFilters ? "Prueba limpiar los filtros activos o registra un nuevo gasto." : "Registra tu primer movimiento en menos de 5 segundos."}</p>
          <div class="empty-actions">
            ${hasFilters ? `<button type="button" class="btn-outline" data-action="clear-filters">Limpiar filtros</button>` : ""}
            <button type="button" class="btn-primary" data-action="quick-add">Nuevo movimiento</button>
          </div>
        </div>
      `;
      return;
    }

    els.emptyStateContainer.classList.add("hidden");
    els.virtualViewport.classList.remove("hidden");

    const { flat, totalHeight } = buildVirtualItems(rows);
    virtualFlatItems = flat;
    els.virtualSpacer.style.height = `${totalHeight}px`;
    renderVirtualSlice();
  }

  function renderAnnual() {
    const { annual } = getAnalytics();
    const sum = { comida: 0, compras: 0, casa: 0, gasolina: 0, fijos: 0, moto: 0, total: 0 };

    els.annualBody.innerHTML = annual
      .map((m) => {
        const t = getMonthTotal(m);
        sum.comida += m.comida || 0;
        sum.compras += m.compras || 0;
        sum.casa += m.casa || 0;
        sum.gasolina += m.gasolina || 0;
        sum.fijos += m.fijos || 0;
        sum.moto += m.moto || 0;
        sum.total += t;
        return `
          <tr>
            <td>${escapeHtml(m.mes)}</td>
            <td class="num">${fmtCOP(m.comida)}</td>
            <td class="num">${fmtCOP(m.compras)}</td>
            <td class="num">${fmtCOP(m.casa)}</td>
            <td class="num">${fmtCOP(m.gasolina)}</td>
            <td class="num">${fmtCOP(m.fijos)}</td>
            <td class="num">${fmtCOP(m.moto)}</td>
            <td class="num"><strong>${fmtCOP(t)}</strong></td>
          </tr>
        `;
      })
      .join("");

    els.annualFoot.innerHTML = `
      <tr>
        <td>Total 2026</td>
        <td class="num">${fmtCOP(sum.comida)}</td>
        <td class="num">${fmtCOP(sum.compras)}</td>
        <td class="num">${fmtCOP(sum.casa)}</td>
        <td class="num">${fmtCOP(sum.gasolina)}</td>
        <td class="num">${fmtCOP(sum.fijos)}</td>
        <td class="num">${fmtCOP(sum.moto)}</td>
        <td class="num">${fmtCOP(sum.total)}</td>
      </tr>
    `;
  }

  function renderIngresos() {
    const { allIncomes, incomeTotal, incomePaid, incomePending, annual } = getAnalytics();
    const dic = annual.find((m) => m.mes === "Diciembre");
    const gastoDic = dic ? dic.total_personal : 0;
    const netDic = incomeTotal - gastoDic;
    const netSign = netDic >= 0 ? "+" : "-";

    els.incomeKpis.innerHTML = `
      <article class="mini-kpi">
        <div class="card-label">Ingresos diciembre</div>
        <div class="mini-kpi-val tabular val-pos">${fmtCOP(incomeTotal)}</div>
        <div class="mini-kpi-sub">${allIncomes.length} ${allIncomes.length === 1 ? "registro" : "registros"}</div>
      </article>
      <article class="mini-kpi">
        <div class="card-label">Cobrado / Pendiente</div>
        <div class="mini-kpi-val tabular">${fmtCOP(incomePaid)}</div>
        <div class="mini-kpi-sub tabular">Por cobrar: ${fmtCOP(incomePending)}</div>
      </article>
      <article class="mini-kpi">
        <div class="card-label">Balance neto (Dic)</div>
        <div class="mini-kpi-val tabular ${netDic >= 0 ? "val-pos" : "val-neg"}">${state.privacy ? "••••" : `${netSign}${fmtCOP(Math.abs(netDic))}`}</div>
        <div class="mini-kpi-sub tabular">Gastos: ${fmtCOP(gastoDic)}</div>
      </article>
    `;

    const q = state.incomeSearch.toLowerCase();
    const filtered = allIncomes
      .filter((inc) => {
        if (state.incomeStatusFilter !== "ALL" && (inc.estado || "Pagado") !== state.incomeStatusFilter) return false;
        if (q) {
          const hay = `${inc.cliente || ""} ${inc.empresa || ""} ${inc.trabajo || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));

    if (filtered.length === 0) {
      els.incomeList.innerHTML = `
        <div class="empty-state" style="border:none">
          <h3>Sin ingresos registrados</h3>
          <p>Registra un ingreso o sincronízalo desde tu tabla INGRESOS DICIEMBRE en Notion.</p>
          <button type="button" class="btn-primary" data-action="quick-add-income">Registrar ingreso</button>
        </div>
      `;
      return;
    }

    els.incomeList.innerHTML = filtered
      .map((inc) => {
        const isPending = (inc.estado || "").toLowerCase() === "pendiente";
        const statusLabel = inc.estado || "Pagado";
        const metaParts = [
          inc.fecha ? formatShortDate(inc.fecha, "Diciembre") : "Sin fecha",
          inc.trabajo || inc.empresa || "Ingreso personal",
          inc.metodo || "Bancolombia"
        ];
        if (inc.isLocal) metaParts.push("Local");
        return `
          <div class="income-row">
            <div>
              <div class="inc-title">${escapeHtml(inc.cliente || inc.empresa || "Ingreso")}</div>
              <div class="inc-sub">${metaParts.map((p) => `<span>${escapeHtml(p)}</span>`).join("<span>·</span>")}</div>
            </div>
            <div class="inc-right">
              <div class="inc-amt tabular">+${fmtCOP(inc.cotizacion)}</div>
              <span class="status-tag ${isPending ? "pending" : "paid"}">${escapeHtml(statusLabel)}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderPendientes() {
    if (!els.pendingList) return;
    const { wallet } = getAnalytics();
    const items = state.pendingItems || [];
    const activeItems = items.filter((i) => !i.completado);
    const doneCount = items.length - activeItems.length;
    const totalEstimated = activeItems.reduce((acc, i) => acc + Number(i.costo || 0), 0);

    // Group items by category
    const groupMap = new Map();
    items.forEach((item) => {
      const g = item.grupo || "Otros";
      if (!groupMap.has(g)) groupMap.set(g, []);
      groupMap.get(g).push(item);
    });

    if (els.pendingKpis) {
      const coverNote = totalEstimated > 0
        ? (wallet.total >= totalEstimated
          ? `Cubierto con tu líquido actual (${fmtCOP(wallet.total)})`
          : `Faltan ${fmtCOP(totalEstimated - Math.max(0, wallet.total))} frente a tu líquido actual`)
        : "Agrega montos estimados para presupuestar";
      els.pendingKpis.innerHTML = `
        <article class="mini-kpi">
          <div class="card-label">Total estimado pendiente</div>
          <div class="mini-kpi-val tabular">${fmtCOP(totalEstimated)}</div>
          <div class="mini-kpi-sub ${!state.privacy && totalEstimated > 0 && wallet.total >= totalEstimated ? "val-pos" : ""}">${coverNote}</div>
        </article>
        <article class="mini-kpi">
          <div class="card-label">Pendientes activos</div>
          <div class="mini-kpi-val tabular">${activeItems.length}</div>
          <div class="mini-kpi-sub">${groupMap.size} categorías${doneCount > 0 ? ` · ${doneCount} completados` : ""}</div>
        </article>
      `;
    }

    if (els.pendingSub) {
      els.pendingSub.textContent = items.length === 0
        ? "Sin compras ni mejoras pendientes"
        : "Toca una categoría para desplegar sus pendientes";
    }

    if (items.length === 0) {
      els.pendingList.innerHTML = `
        <div class="empty-state">
          <h3>Sin pendientes registrados</h3>
          <p>Agrega cosas que planeas comprar, mejorar o pagar.</p>
          <button type="button" class="btn-primary" data-action="add-pending">Agregar pendiente</button>
        </div>
      `;
      return;
    }

    els.pendingList.innerHTML = Array.from(groupMap.entries())
      .map(([groupName, groupItems]) => {
        const isOpen = state.openPendingGroups.has(groupName);
        const activeInGroup = groupItems.filter((i) => !i.completado);
        const groupSum = activeInGroup.reduce((acc, i) => acc + Number(i.costo || 0), 0);
        const color = PENDING_GROUP_COLORS[groupName] || "#6B7280";
        const sorted = groupItems.slice().sort((a, b) => Number(Boolean(a.completado)) - Number(Boolean(b.completado)));

        return `
          <div class="pending-group ${isOpen ? "open" : ""}">
            <button type="button" class="pending-group-head" data-toggle-group="${escapeHtml(groupName)}" aria-expanded="${isOpen}">
              <div class="pending-group-left">
                <span class="pending-group-dot" style="background:${color}"></span>
                <div>
                  <div class="pending-group-name">${escapeHtml(groupName)}</div>
                  <div class="pending-group-count">${activeInGroup.length} pendiente${activeInGroup.length === 1 ? "" : "s"}${groupItems.length > activeInGroup.length ? ` · ${groupItems.length - activeInGroup.length} listo${groupItems.length - activeInGroup.length === 1 ? "" : "s"}` : ""}</div>
                </div>
              </div>
              <div class="pending-group-right">
                ${groupSum > 0 ? `<span class="pending-group-sum tabular">~${fmtCOP(groupSum)}</span>` : ""}
                <svg class="pending-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
            </button>
            <div class="pending-group-body">
              ${sorted
                .map((item) => `
                  <div class="pending-row ${item.completado ? "done" : ""}" data-pid="${escapeHtml(item.id)}">
                    <input type="checkbox" class="pending-check" ${item.completado ? "checked" : ""} aria-label="Marcar ${escapeHtml(item.titulo)} como completado" />
                    <div class="pending-info">
                      <div class="pending-title">${escapeHtml(item.titulo)}</div>
                      <div class="pending-meta">
                        <span class="pending-tag ${item.tipo === "Mejorar" ? "mejorar" : item.tipo === "Pagar" ? "pagar" : ""}">${escapeHtml(item.tipo || "Comprar")}</span>
                        <span>${formatShortDate(item.fecha, "Dic")}</span>
                      </div>
                    </div>
                    <div class="pending-cost tabular">${item.costo > 0 ? `~${fmtCOP(item.costo)}` : "Por definir"}</div>
                    <button type="button" class="pending-del" data-del-pending="${escapeHtml(item.id)}" title="Eliminar" aria-label="Eliminar ${escapeHtml(item.titulo)}">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>
                `)
                .join("")}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderAll() {
    renderSummary();
    renderMovimientos();
    renderIngresos();
    renderPendientes();
    renderAnnual();
  }

  // ---------------- NAVIGATION & QUICK ADD ----------------
  function switchView(view) {
    state.view = view;
    document.querySelectorAll(".view").forEach((v) => v.classList.add("hidden"));
    const target = document.getElementById(`view-${view}`);
    if (target) target.classList.remove("hidden");
    document.querySelectorAll("[data-view]").forEach((b) =>
      b.classList.toggle("active", b.dataset.view === view)
    );
    if (view === "movimientos") renderVirtualSlice();
  }

  function setQuickType(type) {
    state.quickType = type === "ingreso" ? "ingreso" : "gasto";
    const isInc = state.quickType === "ingreso";
    els.quickTypeToggle.querySelectorAll(".type-btn").forEach((b) =>
      b.classList.toggle("active", b.dataset.qtype === state.quickType)
    );
    els.gastoFields.classList.toggle("hidden", isInc);
    els.ingresoFields.classList.toggle("hidden", !isInc);
    els.inputDesc.placeholder = isInc ? "Cliente o concepto (ej. Amante, Freelance)" : "Nota opcional (ej. Café, D1)";
    els.btnSubmitQuick.textContent = isInc ? "Guardar ingreso" : "Guardar gasto";
  }

  function openQuickAdd(defaultType = "gasto") {
    setQuickType(defaultType);
    els.formError.textContent = "";
    els.inputAmount.value = "";
    els.inputDesc.value = "";
    els.quickAddModal.classList.remove("hidden");
    setTimeout(() => els.inputAmount.focus(), 30);
  }

  function closeQuickAdd() {
    els.quickAddModal.classList.add("hidden");
  }

  // ---------------- EVENT LISTENERS ----------------
  document.querySelectorAll("[data-view]").forEach((b) =>
    b.addEventListener("click", () => switchView(b.dataset.view))
  );

  document.querySelectorAll("[data-period]").forEach((b) =>
    b.addEventListener("click", () => {
      state.period = b.dataset.period;
      document.querySelectorAll("[data-period]").forEach((x) =>
        x.classList.toggle("active", x.dataset.period === state.period)
      );
      renderAll();
    })
  );

  els.btnPrivacy.addEventListener("click", () => {
    state.privacy = !state.privacy;
    applyPrivacyUI();
    renderAll();
  });

  els.btnTheme.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  });

  els.toggleAmante.addEventListener("change", () => {
    state.includeAmante = els.toggleAmante.checked;
    renderAll();
  });

  els.btnGoMovs.addEventListener("click", () => switchView("movimientos"));
  els.btnOpenQuickAdd.addEventListener("click", () => openQuickAdd(state.view === "ingresos" ? "ingreso" : "gasto"));
  if (els.btnAddIncomeDirect) els.btnAddIncomeDirect.addEventListener("click", () => openQuickAdd("ingreso"));
  els.btnCloseModal.addEventListener("click", closeQuickAdd);

  els.quickTypeToggle.addEventListener("click", (e) => {
    const b = e.target.closest(".type-btn");
    if (b && b.dataset.qtype) setQuickType(b.dataset.qtype);
  });

  els.incomeStatusPicker.addEventListener("click", (e) => {
    const chip = e.target.closest(".cat-chip");
    if (!chip) return;
    state.selectedIncomeStatus = chip.dataset.status;
    els.incomeStatusPicker.querySelectorAll(".cat-chip").forEach((c) =>
      c.classList.toggle("active", c === chip)
    );
  });

  if (els.searchIncome) {
    els.searchIncome.addEventListener("input", () => {
      state.incomeSearch = sanitizeText(els.searchIncome.value, 60);
      renderIngresos();
    });
  }
  if (els.filterIncomeStatus) {
    els.filterIncomeStatus.addEventListener("change", () => {
      state.incomeStatusFilter = els.filterIncomeStatus.value;
      renderIngresos();
    });
  }
  els.quickAddModal.addEventListener("click", (e) => {
    if (e.target === els.quickAddModal) closeQuickAdd();
  });

  // Live numeric formatting on Amount input
  els.inputAmount.addEventListener("input", () => {
    const digits = els.inputAmount.value.replace(/[^\d]/g, "").slice(0, 9);
    els.inputAmount.value = digits ? Number(digits).toLocaleString("es-CO") : "";
    els.formError.textContent = "";
  });

  els.catPicker.addEventListener("click", (e) => {
    const chip = e.target.closest(".cat-chip");
    if (!chip) return;
    state.selectedQuickCat = chip.dataset.cat;
    els.catPicker.querySelectorAll(".cat-chip").forEach((c) =>
      c.classList.toggle("active", c === chip)
    );
  });

  // Optimistic UI Submit (3 interactions: Monto -> Categoría -> Guardar)
  els.quickAddForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = sanitizeAmount(els.inputAmount.value);
    if (!amount) {
      els.formError.textContent = "Ingresa un monto válido mayor a 0";
      els.inputAmount.focus();
      return;
    }

    const descRaw = sanitizeText(els.inputDesc.value, 80);
    const method = sanitizeText(els.inputMethod.value, 30) || "Bancolombia";
    const today = new Date();
    const isoDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    if (state.quickType === "ingreso") {
      const newInc = {
        id: `local_inc_${Date.now()}`,
        cliente: descRaw || "Ingreso personal",
        empresa: "",
        trabajo: descRaw || "Ingreso registrado",
        cotizacion: amount,
        fecha: isoDate,
        metodo: method,
        estado: state.selectedIncomeStatus || "Pagado",
        isLocal: true
      };
      state.localIncomes = [newInc, ...state.localIncomes];
      saveLocalList(LS_KEY_LOCAL_INCOMES, state.localIncomes);
      invalidateMemo();
      closeQuickAdd();
      renderAll();

      showToast(`Ingreso guardado: ${newInc.cliente} (+${fmtCOP(amount)})`, () => {
        state.localIncomes = state.localIncomes.filter((i) => i.id !== newInc.id);
        saveLocalList(LS_KEY_LOCAL_INCOMES, state.localIncomes);
        invalidateMemo();
        renderAll();
        showToast("Ingreso deshecho");
      });
      return;
    }

    const cat = CAT_META[state.selectedQuickCat] ? state.selectedQuickCat : "FOOD";
    const desc = descRaw || CAT_META[cat].label;

    const newItem = {
      id: `local_${Date.now()}`,
      mes: BASE_DATA.mes_actual || "Diciembre",
      categoria: cat,
      fecha: isoDate,
      descripcion: desc,
      valor: amount,
      metodo: method,
      isLocal: true
    };

    // Optimistic update immediately
    state.localMovs = [newItem, ...state.localMovs];
    saveLocalList(LS_KEY_LOCAL_MOVS, state.localMovs);
    invalidateMemo();
    closeQuickAdd();
    renderAll();

    showToast(`Guardado: ${desc} (${fmtCOP(amount)})`, () => {
      state.localMovs = state.localMovs.filter((m) => m.id !== newItem.id);
      saveLocalList(LS_KEY_LOCAL_MOVS, state.localMovs);
      invalidateMemo();
      renderAll();
      showToast("Movimiento deshecho");
    });
  });

  els.toastUndo.addEventListener("click", () => {
    if (state.lastUndoAction) {
      const fn = state.lastUndoAction;
      state.lastUndoAction = null;
      fn();
    }
  });

  // Delegated empty-state actions
  document.body.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    if (actionBtn.dataset.action === "quick-add") openQuickAdd("gasto");
    if (actionBtn.dataset.action === "quick-add-income") openQuickAdd("ingreso");
    if (actionBtn.dataset.action === "add-pending") openPendingModal();
    if (actionBtn.dataset.action === "clear-filters") {
      state.search = "";
      state.cat = "ALL";
      state.met = "ALL";
      els.searchInput.value = "";
      els.filterCat.value = "ALL";
      els.filterMet.value = "ALL";
      renderMovimientos();
    }
  });

  els.searchInput.addEventListener("input", () => {
    state.search = sanitizeText(els.searchInput.value, 60);
    els.virtualViewport.scrollTop = 0;
    renderMovimientos();
  });

  els.filterCat.addEventListener("change", () => {
    state.cat = els.filterCat.value;
    els.virtualViewport.scrollTop = 0;
    renderMovimientos();
  });

  els.filterMet.addEventListener("change", () => {
    state.met = els.filterMet.value;
    els.virtualViewport.scrollTop = 0;
    renderMovimientos();
  });

  els.btnSortOrder.addEventListener("click", () => {
    state.sortAsc = !state.sortAsc;
    els.sortLabel.textContent = state.sortAsc ? "Más antiguo" : "Más reciente";
    els.virtualViewport.scrollTop = 0;
    renderMovimientos();
  });

  els.virtualViewport.addEventListener("scroll", () => {
    window.requestAnimationFrame(renderVirtualSlice);
  });

  els.btnExportCsv.addEventListener("click", () => {
    const rows = getFilteredSortedMovs();
    const header = ["Mes", "Fecha", "Categoria", "Descripcion", "Metodo", "Valor"];
    const csv = [
      header.join(","),
      ...rows.map((r) => [
        r.mes,
        r.fecha,
        r.categoria,
        `"${String(r.descripcion || "").replace(/"/g, '""')}"`,
        r.metodo,
        r.valor
      ].join(","))
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `finanzas_sergio_${state.period.toLowerCase()}.csv`;
    a.click();
  });

  // ---------------- WALLET ADJUSTMENT MODAL ----------------
  function formatLiveNumeric(inputEl) {
    const raw = inputEl.value.trim();
    const neg = raw.startsWith("-");
    const digits = raw.replace(/[^\d]/g, "").slice(0, 9);
    inputEl.value = digits ? (neg ? "-" : "") + Number(digits).toLocaleString("es-CO") : (neg ? "-" : "");
  }

  function parseSignedAmount(raw) {
    const s = String(raw ?? "").trim();
    if (!s) return 0;
    const neg = s.startsWith("-");
    const digits = s.replace(/[^\d]/g, "");
    if (!digits) return 0;
    const n = Number(digits);
    return Number.isFinite(n) ? (neg ? -Math.round(n) : Math.round(n)) : 0;
  }

  function openWalletModal() {
    if (!els.walletModal) return;
    const { wallet } = getAnalytics();
    els.inputWalletCash.value = (wallet.cash < 0 ? "-" : "") + Math.abs(Math.round(wallet.cash)).toLocaleString("es-CO");
    els.inputWalletTransfer.value = (wallet.transfer < 0 ? "-" : "") + Math.abs(Math.round(wallet.transfer)).toLocaleString("es-CO");
    els.walletModal.classList.remove("hidden");
    setTimeout(() => els.inputWalletCash.focus(), 40);
  }

  function closeWalletModal() {
    if (els.walletModal) els.walletModal.classList.add("hidden");
  }

  if (els.btnAdjustWallet && els.walletModal) {
    els.btnAdjustWallet.addEventListener("click", openWalletModal);
    els.btnCloseWalletModal.addEventListener("click", closeWalletModal);
    els.walletModal.addEventListener("click", (e) => {
      if (e.target === els.walletModal) closeWalletModal();
    });
    els.inputWalletCash.addEventListener("input", () => formatLiveNumeric(els.inputWalletCash));
    els.inputWalletTransfer.addEventListener("input", () => formatLiveNumeric(els.inputWalletTransfer));

    els.walletForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const { wallet } = getAnalytics();
      const prevOffsets = { ...state.walletOffsets };
      const desiredCash = parseSignedAmount(els.inputWalletCash.value);
      const desiredTransfer = parseSignedAmount(els.inputWalletTransfer.value);

      state.walletOffsets = {
        cash: desiredCash - wallet.autoCash,
        transfer: desiredTransfer - wallet.autoTransfer
      };
      saveWalletOffsets(state.walletOffsets);
      invalidateMemo();
      closeWalletModal();
      renderAll();

      showToast("Saldos actuales guardados", () => {
        state.walletOffsets = prevOffsets;
        saveWalletOffsets(state.walletOffsets);
        invalidateMemo();
        renderAll();
        showToast("Ajuste de saldos deshecho");
      });
    });

    els.btnResetWallet.addEventListener("click", () => {
      const prevOffsets = { ...state.walletOffsets };
      state.walletOffsets = { cash: 0, transfer: 0 };
      saveWalletOffsets(state.walletOffsets);
      invalidateMemo();
      closeWalletModal();
      renderAll();

      showToast("Cálculo automático restablecido", () => {
        state.walletOffsets = prevOffsets;
        saveWalletOffsets(state.walletOffsets);
        invalidateMemo();
        renderAll();
      });
    });
  }

  // ---------------- PENDING ITEMS MODAL & ACTIONS ----------------
  function openPendingModal() {
    if (!els.pendingModal) return;
    state.selectedPendingType = "Comprar";
    if (els.pendingTypeToggle) {
      els.pendingTypeToggle.querySelectorAll(".type-btn").forEach((b) =>
        b.classList.toggle("active", b.dataset.ptype === "Comprar")
      );
    }
    els.inputPendingTitle.value = "";
    els.inputPendingCost.value = "";
    els.pendingFormError.textContent = "";
    els.pendingModal.classList.remove("hidden");
    setTimeout(() => els.inputPendingTitle.focus(), 40);
  }

  function closePendingModal() {
    if (els.pendingModal) els.pendingModal.classList.add("hidden");
  }

  if (els.btnAddPending && els.pendingModal) {
    els.btnAddPending.addEventListener("click", openPendingModal);
    els.btnClosePendingModal.addEventListener("click", closePendingModal);
    els.pendingModal.addEventListener("click", (e) => {
      if (e.target === els.pendingModal) closePendingModal();
    });
    els.pendingTypeToggle.addEventListener("click", (e) => {
      const btn = e.target.closest(".type-btn");
      if (!btn) return;
      state.selectedPendingType = btn.dataset.ptype || "Comprar";
      els.pendingTypeToggle.querySelectorAll(".type-btn").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
    });
    els.inputPendingCost.addEventListener("input", () => {
      const digits = els.inputPendingCost.value.replace(/[^\d]/g, "").slice(0, 9);
      els.inputPendingCost.value = digits ? Number(digits).toLocaleString("es-CO") : "";
    });
    els.pendingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const titulo = sanitizeText(els.inputPendingTitle.value, 80);
      if (!titulo) {
        els.pendingFormError.textContent = "Escribe qué quieres comprar o mejorar";
        els.inputPendingTitle.focus();
        return;
      }
      const digits = els.inputPendingCost.value.replace(/[^\d]/g, "");
      const costo = digits ? Math.min(999999999, Math.round(Number(digits))) : 0;
      const today = new Date();
      const isoDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      const grupo = (els.inputPendingGroup && els.inputPendingGroup.value) || "Otros";
      const newPending = {
        id: `pend_${Date.now()}`,
        grupo,
        titulo,
        costo,
        tipo: state.selectedPendingType || "Comprar",
        fecha: isoDate,
        completado: false
      };
      state.pendingItems = [newPending, ...state.pendingItems];
      state.openPendingGroups.add(grupo);
      savePendingItems(state.pendingItems);
      closePendingModal();
      renderPendientes();
      showToast(`Pendiente agregado: ${titulo}`, () => {
        state.pendingItems = state.pendingItems.filter((p) => p.id !== newPending.id);
        savePendingItems(state.pendingItems);
        renderPendientes();
        showToast("Pendiente deshecho");
      });
    });
  }

  if (els.pendingList) {
    els.pendingList.addEventListener("change", (e) => {
      const chk = e.target.closest(".pending-check");
      if (!chk) return;
      const row = chk.closest(".pending-row");
      if (!row) return;
      const id = row.dataset.pid;
      const prev = state.pendingItems.map((p) => ({ ...p }));
      state.pendingItems = state.pendingItems.map((p) =>
        p.id === id ? { ...p, completado: chk.checked } : p
      );
      savePendingItems(state.pendingItems);
      renderPendientes();
      showToast(chk.checked ? "Marcado como completado" : "Marcado como pendiente", () => {
        state.pendingItems = prev;
        savePendingItems(state.pendingItems);
        renderPendientes();
      });
    });

    els.pendingList.addEventListener("click", (e) => {
      const toggleBtn = e.target.closest("[data-toggle-group]");
      if (toggleBtn) {
        const groupName = toggleBtn.dataset.toggleGroup;
        if (state.openPendingGroups.has(groupName)) state.openPendingGroups.delete(groupName);
        else state.openPendingGroups.add(groupName);
        renderPendientes();
        return;
      }
      const delBtn = e.target.closest("[data-del-pending]");
      if (!delBtn) return;
      const id = delBtn.dataset.delPending;
      const target = state.pendingItems.find((p) => p.id === id);
      if (!target) return;
      const prev = state.pendingItems.map((p) => ({ ...p }));
      state.pendingItems = state.pendingItems.filter((p) => p.id !== id);
      addDismissedPendingId(id);
      savePendingItems(state.pendingItems);
      renderPendientes();
      showToast(`Eliminado: ${target.titulo}`, () => {
        state.pendingItems = prev;
        savePendingItems(state.pendingItems);
        renderPendientes();
      });
    });
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  applyTheme();
  applyPrivacyUI();
  applyBlockOrder();
  renderAll();
})();
