import { Book } from "./xlsx.js"; import { EXP, num, iso, ymd, date, dim, norm, compute, NOBODY } from "./core.js"; import { view } from "./store.js";
const NEED = ["Записи", "Дела", "Привычки", "Платежи", "Цели", "Долги", "Бюджет", "Слова", "Старт", "Обмен"], EPOCH = 25569, S = JSON.stringify;
const str = x => x === null || x === undefined ? "" : String(x).trim(), n0 = x => typeof x === "number" ? x : null, serial = d => d ? num(d) + EPOCH : null, day = x => typeof x === "number" && x > 32 ? iso(Math.floor(x) - EPOCH) : null;
const hash = s => { let a = 0x811c9dc5, b = 0x1b873593; for (const c of s) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 0x01000193); b = Math.imul(b ^ k, 0x5bd1e995) ^ (b >>> 13); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const ROWS = {
todo: { sheet: "Дела", from: 8, n: 200, cols: "BCDE", get: ([d, t, w, ok]) => str(t) ? [day(d) || "", str(t), str(w), str(ok) ? 1 : 0] : null, put: ([d, t, w, ok]) => [serial(d), t, w, ok ? "✓" : null], rec: r => [r.d || "", str(r.text), str(r.who), r.done ? 1 : 0], make: ([d, text, who, ok], old, now) => ({ d: d || null, text, who: who || null, done: ok ? old?.done || now : null }), title: "дел" },
pay: { sheet: "Платежи", from: 8, n: 25, cols: "BCDEFNO", get: ([a, s, d, m, w, f, l]) => str(a) ? [str(a), n0(s), n0(d), n0(m), str(w), day(f) || "", day(l) || ""] : null, put: ([a, s, d, m, w, f, l]) => [a, s, d, m, w, serial(f), serial(l)], rec: r => [str(r.name), r.sum ?? null, r.day ?? null, r.month || null, str(r.word), r.since || "", r.till || ""], make: ([name, sum, day_, month, word, since, till]) => ({ name, sum, day: day_, month, word: word || null, since: since || null, till: till || null }), name: 0, title: "платежей" },
goal: { sheet: "Цели", from: 8, n: 8, cols: "BCDEF", get: ([a, x, y, z, w]) => str(a) ? [str(a), n0(x), n0(y), n0(z), str(w)] : null, put: x => x, rec: r => [str(r.name), r.need ?? null, r.was ?? null, r.per ?? null, str(r.word)], make: ([name, need, was, per, word]) => ({ name, need, was, per, word: word || null }), name: 0, title: "целей" },
debt: { sheet: "Долги", from: 8, n: 14, cols: "BCD", get: ([a, x, d]) => str(a) ? [str(a), n0(x) || 0, day(d) || ""] : null, put: ([a, x, d]) => [a, x || null, serial(d)], rec: r => [str(r.name), r.was || 0, r.due || ""], make: ([name, was, due]) => ({ name, was, due: due || null }), name: 0, title: "людей в долгах" },
word: { sheet: "Слова", from: 8, n: 40, cols: "BCDE", get: ([w, c, t, g]) => str(w) ? [norm(w), str(c), str(t), str(g)] : null, put: x => x, rec: r => [r.w, r.cat || "", str(r.what), str(r.tag)], make: ([w, cat, what, tag]) => ({ w, cat, what: what || null, tag: tag || null }), name: 0, title: "своих слов" },
};
const OLD = "old:", H1 = 9, HN = 408, HC = "EFGHI", B1 = 9, OWN = 3;
const DAYS = 400, SLOTS = 12, BH = 14, EXTRA = 200, R1 = 6, R2 = R1 + DAYS * BH + 3, RN = R2 + EXTRA - 1; export const month1 = n => { const [y, m] = ymd(n); return date(y, m, 1); };
export function seat(days, day0) { const n = new Map(); let x = R2; const out = days.map(d => { const i = d - day0, k = n.get(i) || 0; if (i < 0 || i >= DAYS || k >= SLOTS) return x++; n.set(i, k + 1); return R1 + i * BH + 1 + k; }); return x > RN + 1 ? null : out; }
const SET = ["bal", "start", "pd", "av", "inc", "hrs", "pdb", "avb"], NM = SET.length, SAT = [7, 8, 11, 12, 27, 28, 13, 14, 23, 24, 25, 26], setOf = r => [...SET.map(k => r?.[k] ?? (k === "start" ? "" : null)), ...[0, 1, 2, 3].map(i => r?.names?.[i] || "")];
export class NotOurs extends Error {}
export async function read(bytes, today, demo = false) {
let b; try { b = await Book.open(bytes); } catch { throw new NotOurs("Это не таблица Excel"); }
if (!(b.sheets.has("Долги") && b.sheets.has("Месяц")) && b.sheets.has("Обмен") && b.sheets.has("Старт")) throw new NotOurs("Это таблица прошлой версии. Скачай новую в кабинете на сайте");
if (NEED.some(s => !b.sheets.has(s))) throw new NotOurs(b.sheets.has("Расчёт") ? "Обмен работает только с таблицей для себя, а это другая" : "Это не таблица «Копуша» для себя");
const X = { book: b, base: new Map(), gone: [], tab: "", rows: {}, today }, all = (s, c1, c2, r1, r2) => b.cells(s, (c, r) => c >= c1 && c <= c2 && c.length === 1 && r >= r1 && r <= r2), at = (m, cols, r) => [...cols].map(c => m.get(c + r) ?? null);
const st = await all("Старт", "B", "C", 7, 48); if (!demo && [...st].some(([k, v]) => k[0] === "B" && /^Это пример/.test(str(v)))) throw new NotOurs("Это пример с выдуманной семьёй. Выбери свою таблицу");
const old = await b.cells("Обмен", () => true); for (const [k, v] of old) if (k[0] === "A" && old.has("B" + k.slice(1))) { const c = x => String(old.get(x + k.slice(1)) ?? ""), id = c("B"), was = c("C"); if (v === "v1") X.tab = id; else if (/^Стёрто/.test(v)) X.gone.push([id, ...JSON.parse(was)]); else X.base.set(v, { id, was, u: JSON.parse(c("D") || "0") }); }
const bud = await all("Бюджет", "B", "C", B1, B1 + EXP.length + OWN - 1); X.names = EXP.map((e, i) => str(bud.get("B" + (B1 + i))) || e); const back = c => { const i = X.names.indexOf(c); return i < 0 ? c : EXP[i]; };
X.lims = EXP.map((_, i) => n0(bud.get("C" + (B1 + i)))); X.own = Array.from({ length: OWN }, (_, i) => { const r = B1 + EXP.length + i, a = str(bud.get("B" + r)); return a ? [a, n0(bud.get("C" + r))] : null; });
const c = r => st.get("C" + r) ?? null; X.set = SAT.map((r, i) => i >= NM ? str(c(r)) : i === 1 ? day(c(r)) || "" : n0(c(r)));
const rec = await b.cells("Записи", (c, r) => (r === 1 ? c === "O" || c === "S" || c === "T" : r <= RN && (c === "B" || c === "D" || c === "G" || c === "H"))), base0 = n0(rec.get("O1")); if (!base0) throw new NotOurs("Это старая таблица, без доски дней. Скачай новую в кабинете"); X.build = base0 - EPOCH; const cut = n0(rec.get("S1")); X.day0 = cut ? cut - EPOCH : month1(X.set[1] ? num(X.set[1]) : X.build); X.rec = []; let pv = num(X.set[1] || today);
const line = (r, d) => { const t = str(rec.get("D" + r)); X.rec.push([r, t ? [iso(d), t, back(str(rec.get("H" + r))), str(rec.get("G" + r))] : null]); };
for (let i = 0; i < DAYS; i++) for (let k = 1; k <= SLOTS; k++) line(R1 + i * BH + k, X.day0 + i);
for (let r = R2; r <= RN; r++) {
const n = Math.floor(n0(rec.get("B" + r)) || 0); if (n) { const [y, m, d] = ymd(pv); pv = n < 32 ? date(y, m + (d - n > 10 ? 1 : n > dim(y, m) ? -1 : 0), n) : n - EPOCH; } line(r, pv);
}
for (const [k, t] of Object.entries(ROWS)) { const m = await all(t.sheet, "B", "P", t.from, t.from + t.n); if (k === "goal" || k === "debt") X[k + "0"] = Array.from({ length: t.n + 1 }, (_, i) => n0(m.get((k === "goal" ? "P" : "L") + (t.from + i))) || 0); X.rows[k] = Array.from({ length: t.n }, (_, i) => t.get(at(m, t.cols, t.from + i))); }
X.rows.word = X.rows.word.map(w => w && [w[0], back(w[1]), w[2], w[3]]); X.rest = cut || n0(rec.get("T1")) ? { d: iso(X.day0 - 1), bal: n0(rec.get("T1")) || 0 } : null;
const hb = await all("Привычки", "E", "I", H1 - 1, HN); X.hab = [...HC].map(k => { const name = str(hb.get(k + (H1 - 1))); if (!name) return null; const s = []; for (let r = H1; r <= HN; r++) if (str(hb.get(k + r))) s.push(X.day0 + r - H1); return [name, s]; });
return X;
}
const met = (X, map) => { const t = X.tab && map.get("tab:" + X.tab); return !!t && !t.x; };
export const clash = (X, map) => { const a = map.get("set"), f = X.set; return !met(X, map) && a && !a.x && typeof a.bal === "number" && typeof f[0] === "number" && a.bal !== f[0] ? { app: a.bal, file: f[0] } : null; };
export function incoming(X, map, { time = Date.now(), start = "app", stamp = () => Date.now() } = {}) {
const out = [], n = { add: 0, edit: 0, del: 0 }, live = [...map.values()].filter(r => !r.x), t0 = Math.min(time, Date.now()), get = id => { const r = map.get(id); return r?.undo ? undefined : r; };
const push = ({ undo: _, ...r }, what, u) => { out.push({ ...r, u: u > (map.get(r.id)?.u ?? 0) ? u : stamp() }); if (what) n[what]++; };
const row = (place, k, cur, { rec, make, same, id }, i) => {
const b = X.base.get(place), old = b && get(b.id), was = b?.was, now = cur && S(cur), late = b && (!old || b.u > old.u); if (b && now === was && !late) return;
const mine = old && !old.x ? S(rec(old)) : null, free = late || mine === was || (old?.u ?? 0) < t0;
if (b) {
if (!cur) { if (!old) push({ id: b.id, k, x: 1 }); else if (!old.x && free) push({ id: b.id, k, x: 1 }, "del"); return; }
if (now === mine || !free || !old && same?.(cur)) return; const { x: _, ...o } = old && !old.x ? old : { o: t0 + i }; return push({ ...o, id: b.id, k, ...make(cur, old, X.today) }, old ? "edit" : "add", now === was ? b.u : 0);
}
if (!cur) return; if (same?.(cur)) return; const nid = id(cur); if (get(nid) || out.some(r => r.id === nid)) return; push({ id: nid, k, o: t0 + i, ...make(cur, null, X.today) }, "add");
};
const named = (k, f = r => r.name) => { const s = new Set(live.filter(r => r.k === k).map(r => norm(f(r)))); return c => s.has(norm(c[0])); };
X.rec.forEach(([r, c], i) => row(`Записи${r}`, "rec", c, { rec: q => [q.d, str(q.text), q.cat || "", str(q.who)], make: ([d, text, cat, who]) => ({ d, text, cat: cat || undefined, who: who || undefined }), id: c => `x${r}${hash(S(c))}` }, i));
let folk; const people = () => (folk ??= compute(view(new Map([...map, ...out.map(r => [r.id, r])])), X.today).debts), known = c => people().some(p => norm(p.name) === norm(c[0]) && (!p.auto || !c[1] && (!c[2] || c[2] === p.due)));
for (const [k, t] of Object.entries(ROWS)) X.rows[k].forEach((c, i) => row(`${t.sheet}${t.from + i}`, k, c, { ...t, same: t.name === undefined ? null : k === "debt" ? known : named(k, k === "word" ? r => r.w : undefined), id: c => t.name === undefined ? `x${k}${i}${hash(S(c))}` : `x${k}${hash(norm(c[0]))}` }, i));
if (X.rest && !met(X, map) && ![...map.values()].some(r => r.k === "rec" && r.d <= X.rest.d)) {
const say = x => String(Math.round(Math.abs(x) * 100) / 100).replace(".", ","); let bal = X.rest.bal; const old = (i, text) => push({ id: `${OLD}${X.tab}:${i}`, k: "rec", d: X.rest.d, o: i, text }, "add");
X.goal0.forEach((v, i) => { const g = X.rows.goal[i]; if (v && g) { bal += v; old(i, v > 0 ? `Отложил раньше ${say(v)} ${i ? g[4] || g[0] : ""}`.trim() : `Из копилки раньше ${say(v)} ${i ? g[4] || g[0] : ""}`.trim()); } });
X.debt0.forEach((v, i) => { const p = X.rows.debt[i]; if (v) { bal += v; push({ id: `${OLD}${X.tab}:д${i}`, k: "rec", d: X.rest.d, o: 50 + i, text: `${p ? p[0] + ", " : ""}раньше ${say(v)}`, cat: v > 0 ? "Дал в долг" : "Взял в долг" }, "add"); } });
if (Math.round(bal * 100)) old(99, `Поправка ${bal > 0 ? "+" : ""}${say(bal)}`);
}
const lim = (name, v, place) => {
const id = "lim:" + name, b = X.base.get(place), old = get(id), mine = old && !old.x ? old.sum || 0 : 0; v ||= 0; if (v === mine) return; const same = b && S(v) === b.was, late = b && (!old || b.u > old.u);
if (b ? !late && (same || !(S(mine) === b.was || old.u < t0)) : mine) return; push({ o: t0, ...old, x: undefined, id, k: "lim", name, sum: v }, old ? "edit" : "add", same ? b.u : 0);
};
EXP.forEach((e, i) => lim(e, X.lims[i], `Лимит${i}`));
const cats = named("cat"); X.own.forEach((c, i) => { row(`Своя${i}`, "cat", c && [c[0]], { rec: r => [r.name], make: ([name]) => ({ name }), same: cats, id: c => "xcat" + hash(norm(c[0])) }, i); if (c) lim(c[0], c[1], X.base.get(`Своя${i}`)?.was === S([c[0]]) ? `СвойЛимит${i}` : ""); });
X.hab.forEach((c, i) => {
const b = X.base.get(`Привычка${i}`), bm = X.base.get(`Отметки${i}`), twin = c && live.find(r => r.k === "hab" && norm(r.name) === norm(c[0])), id = b && get(b.id) ? b.id : twin?.id || b?.id || (c && "xhab" + hash(norm(c[0]))); if (!id) return;
row(`Привычка${i}`, "hab", c && [c[0]], { rec: r => [r.name], make: ([name]) => ({ name }), same: () => !!twin, id: () => id }, i); if (!c) return;
const seen = new Map(JSON.parse(bm?.was || "[]").map((d, j) => [d, bm.u?.[j] || 0])), now = new Set(c[1]);
for (const d of now) { const mid = `m:${id}:${d}`, m = get(mid), u = seen.get(d); if (m && !m.x) continue; if (!m || (u === undefined ? b : u > m.u)) push({ id: mid, k: "mark", hab: id, n: d, o: t0 }, "", u); }
for (const d of seen.keys()) if (!now.has(d)) { const mid = `m:${id}:${d}`, m = get(mid); if (!m || !m.x) push({ id: mid, k: "mark", x: 1 }); }
});
for (const [id, k, u] of X.gone) { const r = map.get(id); if (r && !r.x && r.u < u && !out.some(q => q.id === id)) push({ id, k, x: 1 }, k === "mark" ? "" : "del", u); }
const a = get("set"), f = X.set, b = X.base.get("Старт"), mine = setOf(a), has = a && !a.x && typeof a.bal === "number";
if (typeof f[0] === "number") {
const set = (v, u) => push({ ...(has ? a : { o: t0 }), id: "set", k: "set", ...Object.fromEntries(SET.map((k, i) => [k, v[i] === "" ? X.rec.reduce((a, [, c]) => c && c[0] < a ? c[0] : a, X.today) : v[i]])), names: v.slice(NM).filter(Boolean) }, has ? "edit" : "add", u), names = [...new Set([...mine.slice(NM), ...f.slice(NM)].filter(Boolean))].slice(0, 4), four = [0, 1, 2, 3].map(i => names[i] || "");
if (!has) set(f, b && S(f) === b.was ? b.u : 0);
else if (b && met(X, map)) { const asis = S(f) === b.was; if (S(f) !== S(mine) && (b.u > a.u || !asis && (S(mine) === b.was || a.u < t0))) set(f, asis ? b.u : 0); }
else { const v = [start === "file" ? f[0] : start === "sum" ? a.bal + f[0] : a.bal, [mine[1], f[1]].filter(Boolean).sort()[0] || "", ...SET.slice(2).map((_, j) => j + 2).map(i => (start === "file" ? f[i] ?? mine[i] : mine[i] ?? f[i])), ...four]; if (S(v) !== S(mine)) set(v); }
}
return { list: out, n };
}
export async function write(X, map, { ahead = 0, cats = null, tune = null } = {}) {
if (cats) X.names = cats;
const V = view(map), b = X.book, base = [["v1", X.tab ||= crypto.randomUUID().slice(0, 13), "", ""]], over = [], at = id => String(map.get(id)?.u || 0), out = c => { const i = EXP.indexOf(c); return i < 0 ? c : X.names[i]; };
const s = setOf(V.set), has = typeof s[0] === "number", from = has && s[1] || X.set[1], first = from ? month1(num(from)) : X.build, kept = V.rec.filter(r => !r.id.startsWith(OLD)), T = num(X.today), [ty, tm] = ymd(T), low = has || !kept.length ? first : Math.min(first, month1(Math.min(...kept.map(r => num(r.d))))); let day0 = low, recs = kept, place;
for (const d of [low, ...(ahead ? [date(ty, 1, 1), date(ty, tm - 1, 1)] : [date(ty, tm - 11, 1)]).filter(d => d > low)]) { day0 = d; recs = d > low ? kept.filter(r => num(r.d) >= d) : kept; place = seat(recs.map(r => num(r.d)), d); if (place && d + DAYS - T >= ahead) break; }
if (tune) tune(V, recs, day0);
const R = compute(V, X.today), r2 = x => Math.round(x * 100) / 100 || null, all = R.debts.filter(p => p.name !== NOBODY), room = ROWS.debt.n, folk = all.length > room ? [...all.filter(p => !p.auto), ...all.filter(p => p.auto && p.net), ...all.filter(p => p.auto && !p.net)].slice(0, room) : all;
const cut = recs.length < V.rec.length ? compute({ ...V, rec: recs, debts: folk.map(p => ({ name: p.name, was: p.was, due: p.due })) }, X.today) : null, off = folk.map((p, i) => (cut ? r2(p.net - cut.debts[i].net) : null));
if (!place) throw new NotOurs(`В таблицу помещается год записей с ${iso(day0).split("-").reverse().join(".")} и ещё ${EXTRA} сверх этого, а у тебя больше`);
const own = V.cats.slice(0, OWN), known = c => !c || !V.cats.includes(c) || own.includes(c); if (V.cats.length > OWN) over.push(`своих категорий (${V.cats.length - OWN})`);
const cells = new Map(); for (const [r] of X.rec) { for (const c of "DGH") cells.set(c + r, null); if (r >= R2) cells.set("B" + r, null); } let last = "";
cells.set("S1", day0 !== first ? day0 + EPOCH : null); cells.set("T1", cut && r2(R.asof(1e6) - cut.asof(1e6)));
recs.forEach((r, i) => { const k = place[i], cat = r.cat && known(r.cat) ? r.cat : ""; if (k >= R2) { if (r.d !== last) cells.set("B" + k, serial(r.d)); last = r.d; } cells.set("D" + k, r.text); cells.set("H" + k, cat ? out(cat) : null); cells.set("G" + k, r.who || null); base.push([`Записи${k}`, r.id, S([r.d, str(r.text), cat, str(r.who)]), at(r.id)]); });
await b.put("Записи", cells);
const lists = { todo: [...V.todo].sort((a, z) => !!a.done - !!z.done || (a.done ? (a.done < z.done ? 1 : -1) : 0)), pay: V.pay, goal: V.goals, debt: folk.map(p => ({ ...p, id: p.id || "xdebt" + hash(norm(p.name)) })), word: V.words };
for (const [k, t] of Object.entries(ROWS)) { const L = lists[k], m = new Map(), keep = L.slice(0, t.n), show = k === "todo" ? V.todo.filter(r => keep.includes(r)) : keep; if (L.length > t.n) over.push(`${t.title} (${L.length - t.n})`); for (let i = 0; i < t.n; i++) { const r = show[i], c = r && t.rec(r), w = c && t.put(k === "word" ? [c[0], out(c[1]), c[2], c[3]] : c); [...t.cols].forEach((x, j) => m.set(x + (t.from + i), w ? w[j] : null)); if (r) base.push([`${t.sheet}${t.from + i}`, r.id, S(c), at(r.id)]); }
if (k === "goal") for (let i = 0; i < t.n; i++) { const g = keep[i], j = R.goals.findIndex(x => x.id === g?.id); m.set("P" + (t.from + i), cut && j >= 0 ? r2(R.goals[j].have - cut.goals[j].have) : null); }
if (k === "debt") { const more = all.filter(p => !p.auto || p.net).length - room; if (more > 0) over.push(`${t.title} (${more})`); const sum = L => L.reduce((a, p) => a + p.net, 0); off.forEach((v, i) => m.set("L" + (t.from + i), v)); for (let i = off.length; i < room; i++) m.set("L" + (t.from + i), null); m.set("L" + (t.from + room), cut && r2(sum(R.debts) - sum(cut.debts) - off.reduce((a, v) => a + (v || 0), 0))); }
await b.put(t.sheet, m); }
const bud = new Map(); EXP.forEach((e, i) => { const v = V.lim[e] || null; if (cats) bud.set("B" + (B1 + i), X.names[i]); bud.set("C" + (B1 + i), v); base.push([`Лимит${i}`, "lim:" + e, S(v || 0), at("lim:" + e)]); });
for (let i = 0; i < OWN; i++) { const c = own[i], r = B1 + EXP.length + i, v = c ? V.lim[c] || null : null; bud.set("B" + r, c || null); bud.set("C" + r, v); if (c) { const id = [...map.values()].find(x => x.k === "cat" && !x.x && x.name === c).id; base.push([`Своя${i}`, id, S([c]), at(id)], [`СвойЛимит${i}`, "lim:" + c, S(v || 0), at("lim:" + c)]); } } await b.put("Бюджет", bud);
const st = new Map(); if (has) { [s[0], serial(s[1]), ...s.slice(2)].forEach((v, i) => st.set("C" + SAT[i], v || v === 0 ? v : null)); base.push(["Старт", "set", S(s), at("set")]); await b.put("Старт", st); }
const d0 = day0, hb = new Map(); if (V.hab.length > HC.length) over.push(`привычек (${V.hab.length - HC.length})`);
[...HC].forEach((c, i) => { const h = V.hab[i], got = V.marks.get(h?.id) || new Set(), here = []; hb.set(c + (H1 - 1), h?.name || null); for (let r = H1; r <= HN; r++) { const d = d0 + r - H1, on = got.has(d); hb.set(c + r, on ? "✓" : null); if (on) here.push(d); } if (h) base.push([`Привычка${i}`, h.id, S([str(h.name)]), at(h.id)], [`Отметки${i}`, h.id, S(here), S(here.map(d => map.get(`m:${h.id}:${d}`)?.u || 0))]); }); await b.put("Привычки", hb);
[...map.values()].filter(r => r.x && !r.undo && r.k !== "tab").sort((a, z) => z.u - a.u).slice(0, 1000).forEach((r, i) => base.push([`Стёрто${i}`, r.id, S([r.k, r.u]), ""]));
await b.table("Обмен", base); const bytes = await b.bytes();
const tab = { id: "tab:" + X.tab, k: "tab", u: map.get("tab:" + X.tab)?.u }; if (incoming(await read(bytes, X.today, true), new Map(map).set(tab.id, tab)).list.length) throw new Error("проверка обмена не сошлась"); return { bytes, over, tab: tab.id, from: iso(day0), count: recs.length, all: kept.length };
}
export async function renew(oldBytes, blank, today) {
const X = await read(oldBytes, today), map = new Map(), B = await read(blank, today); for (const r of incoming(X, new Map(), { start: "file", time: num(today) * 864e5 }).list) if (!r.x) map.set(r.id, r);
if (!map.has("set") && !X.rec.some(r => r[1])) throw new NotOurs("В этой таблице ещё ничего не записано. Выбери ту, которую ты вёл");
const was = compute(view(map), today);
const tune = (V, recs, day0) => { const cut = pay => compute({ ...V, rec: recs, pay }, today).pays[0]; V.pay = V.pay.map(p => { const a = was.pays.find(q => q.id === p.id); if (!a) return p; const same = q => { const b = cut([q]); return b.old === a.old && b.wait === a.wait && b.paid === a.paid; }; if (same(p)) return p; const q = [a.miss[0], day0, num(today)].filter(Boolean).map(d => ({ ...p, since: iso(d) })).find(same); if (q) map.set(q.id, { ...map.get(q.id), since: q.since }); return q || p; }); };
const out = await write(B, map, { ahead: 60, cats: X.names, tune }), again = new Map(); for (const r of incoming(await read(out.bytes, today), new Map(), { start: "file" }).list) if (!r.x) again.set(r.id, r);
const now = compute(view(again), today), near = (a, b) => Math.abs(a - b) < 1; if (!near(was.balance, now.balance) || !near(was.per, now.per) || was.goals.some((g, i) => !near(g.have, now.goals[i]?.have))) throw new Error("перенос не сошёлся"); return { ...out, balance: now.balance };
}
