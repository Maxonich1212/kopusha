export default ({ kv, D, api, today, watch, ver }) => {
let touched = Date.now(), last = Date.now(), away = 0, had = D.S.rec.length, busy = false; const P = { sec: 0, opens: 1, adds: 0, on: {} }, home = matchMedia("(display-mode: standalone)").matches || !!navigator.standalone;
const seen = () => document.visibilityState === "visible", spot = () => (P.on[document.querySelector("#view")?.dataset.tab || "hello"] ??= [0, 0]), tick = left => { const t = Date.now(), d = t - last; last = t; if ((seen() || left === true) && t - touched < 12e4 && d < 6e4) { P.sec += d / 1000; spot()[0] += d / 1000; } };
const save = async () => { const all = (await kv.get("pulse")) || {}, d = today(), x = all[d] || [0, 0, 0]; const on = { ...x[3] }; for (const [k, v] of Object.entries(P.on)) on[k] = [(on[k]?.[0] || 0) + v[0], (on[k]?.[1] || 0) + v[1]]; all[d] = [x[0] + P.sec, x[1] + P.opens, x[2] + P.adds, on]; P.sec = P.opens = P.adds = 0; P.on = {}; for (const k of Object.keys(all).sort().slice(0, -8)) delete all[k]; await kv.set("pulse", all); return all; };
const send = async () => {
if (busy) return; busy = true; try {
if ((await kv.get("tiho")) || !watch()) { P.sec = P.opens = P.adds = 0; P.on = {}; await kv.del("pulse"); return; }
const all = await save(); if (!navigator.onLine) return;
for (const [day, [sec, opens, adds, on]] of Object.entries(all)) { if (sec < 1 && !opens && !adds) continue; await api("/api/puls", { day, sec: Math.round(sec), opens, adds, ver, home, screens: Object.fromEntries(Object.entries(on || {}).map(([k, v]) => [k, v.map(Math.round)])) }); const now = (await kv.get("pulse")) || {}; delete now[day]; await kv.set("pulse", now); }
} catch {  } finally { busy = false; }
};
addEventListener("click", () => spot()[1]++, { passive: true, capture: true }); for (const e of ["pointerdown", "keydown", "scroll"]) addEventListener(e, () => { tick(); touched = Date.now(); }, { passive: true, capture: true });
document.addEventListener("visibilitychange", () => { if (seen()) { if (Date.now() - away > 3e5) P.opens++; last = touched = Date.now(); } else { tick(true); away = Date.now(); send(); } });
D.on.add(local => { const n = D.S.rec.length; if (local && n > had) P.adds += n - had; had = n; }); setInterval(tick, 15e3); setInterval(() => { tick(); if (seen()) send(); }, 12e4); setTimeout(() => { tick(); send(); }, 4e3);
return { off: async on => { await kv.set("tiho", on); try { on ? localStorage.setItem("tiho", "1") : localStorage.removeItem("tiho"); } catch {  } await api("/api/puls", { off: on, ver, home }).catch(() => {}); if (!on) P.opens++; } };
};
