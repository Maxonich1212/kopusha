export const LAWS = { 2026: { year: 2026, fix: 57390, edge: 300000, pct: 1, cap: 321818, npd: 2400000, vat: 20000000 }, 2027: { year: 2027, fix: 61154, edge: 300000, pct: 1, cap: 342923, npd: 2400000, vat: 20000000 } };
export const LAW = LAWS[2027], lawOf = y => LAWS[y] || (y < 2026 ? LAWS[2026] : LAW);
export const MODES = ["Самозанятый", "ИП, УСН с доходов", "ИП, УСН доходы минус расходы", "ООО, УСН с доходов", "ООО, УСН доходы минус расходы", "Свой процент с дохода", "Без налога"];
const RATES = [0, 6, 15, 6, 15, 0, 0];
export const extra = (mode, inc, exp, L = LAW) => mode === 1 || mode === 2 ? Math.min(L.cap, Math.max(0, (mode === 2 ? inc - exp : inc) - L.edge) * L.pct / 100) : 0;
export function tax({ mode, people, firms = 0, exp = 0, emp = false, crew = 0, ded = 0, rate, whole = false }, L = LAW) {
const inc = people + firms, r = (rate > 0 ? rate : RATES[mode]) / 100, own = L.fix + extra(mode, inc, exp, L), floor = whole ? inc * 0.01 : 0; let t = 0;
if (mode === 0) { const full = people * 0.04 + firms * 0.06, off = people * 0.01 + firms * 0.02; t = full - Math.min(ded, off); }
if (mode === 1) { const full = inc * r; t = Math.max(0, full - own - crew); if (emp) t = Math.max(t, full / 2); }
if (mode === 2) t = Math.max(floor, Math.max(0, inc - exp - own) * r);
if (mode === 3) t = Math.max(inc * r - crew, inc * r / 2);
if (mode === 4) t = Math.max(floor, Math.max(0, inc - exp) * r);
if (mode === 5) t = inc * r;
return Math.round(t);
}
