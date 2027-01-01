const DB = "mozhno", ST = "kv";
const open = () => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let base; const box = async (mode, f) => { base ??= open(); const db = await base; return new Promise((ok, no) => { const t = db.transaction(ST, mode), q = f(t.objectStore(ST)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }); };
export const kv = { get: k => box("readonly", s => s.get(k)), set: (k, v) => box("readwrite", s => s.put(v, k)), del: k => box("readwrite", s => s.delete(k)) };
export const newer = (a, b) => (!a ? b : !b ? a : a.u !== b.u ? (a.u > b.u ? a : b) : JSON.stringify(a) >= JSON.stringify(b) ? a : b);
export function merge(a, b) { const m = new Map(a); for (const [id, r] of b) m.set(id, newer(m.get(id), r)); return m; }
const KINDS = new Set(["set", "rec", "pay", "goal", "lim", "cat", "word", "todo", "hab", "mark", "tab", "chek", "good", "debt", "shift",
"bset", "brec", "bpay", "binv", "bprj", "bcat", "bword", "btodo"]);
export function clean(list) {
const m = new Map(); if (!Array.isArray(list)) return m;
for (const r of list.slice(0, 200000)) {
if (!r || typeof r !== "object" || typeof r.id !== "string" || r.id.length > 80 || !KINDS.has(r.k) || !Number.isFinite(r.u)) continue;
const o = { id: r.id, k: r.k, u: Math.min(r.u, Date.now() + 864e5) };
for (const [k, v] of Object.entries(r)) if (!(k in o) && /^[a-z]{1,8}$/.test(k) && (v === null || typeof v === "number" && Number.isFinite(v) || typeof v === "boolean" || typeof v === "string" && v.length <= 500 || k === "names" && Array.isArray(v))) o[k] = k === "names" ? v.slice(0, 6).map(x => String(x).slice(0, 30)) : v;
if (o.k === "chek") { if (Array.isArray(r.items)) o.items = r.items.slice(0, 300).filter(x => Array.isArray(x) && typeof x[0] === "string" && Number.isFinite(x[1]) && typeof x[2] === "string").map(x => [x[0].slice(0, 80), x[1], x[2].slice(0, 120)]); else if (!o.x) o.items = []; }
if ((o.k === "rec" || o.k === "chek" || o.k === "brec" || o.k === "shift") && !/^\d{4}-\d\d-\d\d$/.test(o.d || "") && !o.x) continue;
m.set(o.id, newer(m.get(o.id), o));
}
return m;
}
export function view(map) {
const S = { set: { names: [] }, rec: [], pay: [], goals: [], lim: {}, cats: [], words: [], todo: [], hab: [], debts: [], shifts: [], marks: new Map(), cheks: new Map(), goods: new Map(), biz: { set: null, rec: [], pay: [], inv: [], prj: [], cats: [], words: [], todo: [] } };
const all = [...map.values()].filter(r => !r.x).sort((a, b) => (a.o ?? a.u) - (b.o ?? b.u));
for (const r of all) {
if (r.k === "set") S.set = { ...r, names: r.names || [] }; else if (r.k === "rec") S.rec.push(r); else if (r.k === "pay") S.pay.push(r); else if (r.k === "goal") S.goals.push(r); else if (r.k === "debt") S.debts.push(r); else if (r.k === "shift") S.shifts.push(r);
else if (r.k === "lim") S.lim[r.name] = r.sum; else if (r.k === "cat") S.cats.push(r.name); else if (r.k === "word") S.words.push(r); else if (r.k === "todo") S.todo.push(r); else if (r.k === "hab") S.hab.push(r);
else if (r.k === "chek") S.cheks.set(r.id, r); else if (r.k === "good") S.goods.set(r.w, r.cat);
else if (r.k === "bset") S.biz.set = r; else if (S.biz[r.k.slice(1)] && r.k[0] === "b") S.biz[r.k.slice(1)].push(r); else if (r.k === "bcat") S.biz.cats.push(r); else if (r.k === "bword") S.biz.words.push(r);
else if (r.k === "mark") { if (!S.marks.has(r.hab)) S.marks.set(r.hab, new Set()); S.marks.get(r.hab).add(r.n); }
}
const byDay = (a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : (a.o ?? 0) - (b.o ?? 0)); S.rec.sort(byDay); S.biz.rec.sort(byDay); return S;
}
export class Data {
constructor() { this.map = new Map(); this.on = new Set(); this.t = 0; }
async load() { const list = await kv.get("data"); this.map = clean(list || []); this.S = view(this.map); }
stamp() { return (this.t = Math.max(Date.now(), this.t + 1)); }
changed(local = true) { this.S = view(this.map); this.saving = kv.set("data", [...this.map.values()]); for (const f of this.on) f(local); return this.saving; }
set(r) { const u = this.stamp(), old = r.id ? this.map.get(r.id) : null, id = r.id || crypto.randomUUID(), x = { o: old?.o ?? u, ...old, ...r, id, u }; if (!r.x) delete x.x; this.map.set(id, x); return x; }
put(r) { const x = this.set(r); this.changed(); return x; }
batch(put, drop = []) { for (const id of drop) { const o = this.map.get(id); if (o) this.map.set(id, { id, k: o.k, u: this.stamp(), x: 1 }); } const a = put.map(r => this.set(r)); this.changed(); return a; }
drop(id) { const o = this.map.get(id); if (o) { this.map.set(id, { id, k: o.k, u: this.stamp(), x: 1 }); this.changed(); } return o; }
rename(swap, now, gone = []) {
const fix = []; for (const r of this.map.values()) { if (r.x) continue; if (r.k === "set") { const names = [...new Set([...now, ...(r.names || []).map(x => swap.get(x) || x).filter(x => x && !gone.includes(x))])].slice(0, 6); if (JSON.stringify(names) !== JSON.stringify(r.names || [])) fix.push({ ...r, names, u: r.u + 1 }); } else if (swap.has(r.who)) fix.push({ ...r, who: swap.get(r.who), u: r.u + 1 }); }
for (const r of fix) this.map.set(r.id, r); if (fix.length) this.changed(); return fix.length;
}
take(list) { for (const r of list) this.map.set(r.id, r); if (list.length) this.changed(); }
back(o) { this.map.set(o.id, { ...o, u: this.stamp() }); this.changed(); }
absorb(other) { const m = merge(this.map, other); let n = 0; for (const [id, r] of m) if (this.map.get(id) !== r) n++; if (n) { this.map = m; this.changed(false); } return n; }
async snapshot(day) { const s = (await kv.get("copies")) || []; if (s[0]?.day === day || !this.map.size) return; await kv.set("copies", [{ day, list: [...this.map.values()] }, ...s].slice(0, 7)); }
export() { return JSON.stringify({ app: "mozhno", v: 1, list: [...this.map.values()] }); }
}
