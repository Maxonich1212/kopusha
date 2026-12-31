import { amount, norm, keyOf, num, ymd, date, dim, MONTHS, dayName, days, plural } from "./core.js"; import { tax, extra, lawOf, MODES } from "./biz.js"; import { INC, INN, EXP, TAX, OUT, TYPE, PLUS, MINUS } from "./delodict.js";
export { INC, INN, EXP, TAX, OUT, MODES, lawOf };
const sum = (a, f = x => x) => a.reduce((s, x) => s + f(x), 0), N = x => (typeof x === "number" && Number.isFinite(x) ? x : 0), r2 = x => Math.round(x * 100) / 100;
export const typeOf = c => (Object.hasOwn(TYPE, c) ? TYPE[c] : "Расход");
export const plus = t => t === "Доход" || t === "Приход";
const has = (h, w) => !!w && ` ${h.replaceAll("+", " ")} `.includes(` ${w}`);
export function category(text, own = []) {
const h = norm(text), mine = own.find(o => o.cat && has(h, norm(o.w)))?.cat; if (!h) return "";
return h.includes("+") ? (plus(typeOf(mine)) && mine ? mine : PLUS.find(([w]) => has(h, w))?.[1] || INC[0]) : mine || MINUS.find(([w]) => has(h, w))?.[1] || "Прочее";
}
export function readEntry(r, B) {
const h = norm(r.text), s = amount(r.text), cat = r.cat || category(r.text, B.words);
return { ...r, h, sum: s, cat, type: s > 0 ? typeOf(cat) : "", p: r.prj || B.prj.find(p => has(h, keyOf(p.name)))?.name || "" };
}
const known = new Map(); let same = "";
function entries(B) {
const k0 = JSON.stringify([B.words.map(w => [w.w, w.cat]), B.prj.map(p => p.name)]); if (k0 !== same || known.size > 30000) { known.clear(); same = k0; }
return B.rec.map(r => { const k = `${r.text}\u0001${r.cat || ""}\u0001${r.prj || ""}`; let p = known.get(k); if (!p) { const { h, sum, cat, type, p: q } = readEntry(r, B); known.set(k, p = { h, sum, cat, type, p: q }); } const n = num(r.d), [y, m] = ymd(n); return { ...r, ...p, n, y, m }; });
}
const work = n => { const w = (n + 3) % 7; return w > 4 ? n + 7 - w : n; };
export const EMPTY = () => ({ set: null, rec: [], pay: [], inv: [], prj: [], cats: [], words: [], todo: [] });
export function compute(B, todayStr) {
const T = num(todayStr), [Y, M, D] = ymd(T), set = B.set || {}, ready = !!B.set, mode = MODES[set.mode] ? set.mode : 6, L = lawOf(Y), START = set.start ? num(set.start) : T, ip = mode === 1 || mode === 2;
const E = entries(B), past = E.filter(e => e.sum && e.n <= T), val = e => (plus(e.type) ? e.sum : -e.sum), asof = t => N(set.bal) + sum(E.filter(e => e.sum && e.n <= t), val), bal = asof(T);
const here = ymd(START)[0] === Y, inc0 = here ? N(set.inc) : 0, exp0 = here ? N(set.exp) : 0, tax0 = here ? N(set.paid) : 0, debt = set.dy && set.dy !== Y ? 0 : N(set.debt), ask = !here && START < T && !(set.dy === Y || !set.dy && typeof set.debt === "number");
const inY = E.filter(e => e.type && e.y === Y), of = (t, m) => sum(inY.filter(e => e.type === t && (!m || e.m === m)), e => e.sum);
const upto = (m, whole = m === 12) => {
const a = inY.filter(e => e.m <= m), firms = sum(a.filter(e => e.cat === INC[1]), e => e.sum), people = inc0 + sum(a.filter(e => e.type === "Доход"), e => e.sum) - firms, exp = exp0 + sum(a.filter(e => e.type === "Расход"), e => e.sum), crew = sum(a.filter(e => e.cat === "Взносы за сотрудников"), e => e.sum);
return { inc: people + firms, exp, tax: tax({ mode, people, firms, exp, crew, emp: !!set.emp, ded: here ? N(set.ded) : 0, rate: set.rate, whole }, L) };
};
const now = upto(M), taxNow = Math.max(now.tax, mode === 2 || mode === 4 ? now.inc * 0.01 : 0), paid = tax0 + of("Налог"), paidCon = of("Взнос");
const owTax = Math.max(0, debt + taxNow - paid), over = extra(mode, now.inc, now.exp, L), owCon = Math.max(0, (ip ? L.fix * M / 12 + over : 0) - paidCon);
const acc = MONTHS.map((_, i) => { const m = i + 1; if (m > M) return 0; const a = upto(m, m === 12), b = i ? upto(i, false) : { tax: 0, inc: 0, exp: 0 }; return a.tax - b.tax + (ip ? L.fix / 12 + extra(mode, a.inc, a.exp, L) - (i ? extra(mode, b.inc, b.exp, L) : 0) : 0); });
const left0 = Math.max(0, paid - debt); let prev = 0;
const terms = (mode === 6 ? [] : mode === 0 ? MONTHS.map((_, i) => i + 1) : [3, 6, 9, 12]).map(m => {
const t = upto(m).tax, pay = Math.max(0, t - Math.max(left0, prev)), dl = work(m < 12 ? date(Y, m + 1, 28) : date(Y + 1, mode === 0 ? 1 : mode === 3 || mode === 4 ? 3 : 4, 28)), own = Math.max(0, t - prev); prev = t;
const state = pay ? (dl < T ? "late" : "wait") : m > M || !t ? "none" : "paid"; return { m, name: mode === 0 ? MONTHS[m - 1] : ["I квартал", "II квартал", "III квартал", "За год"][m / 3 - 1], pay, own, dl, state, label: { late: `Срок был ${dayName(dl)}`, wait: `До ${dayName(dl)}`, none: m > M || m === M && mode !== 0 ? "Ещё идёт" : "Платить нечего", paid: "Оплачен" }[state] };
});
const next = terms.find(t => t.pay) || null, fee = ip ? { all: L.fix, paid: paidCon, left: Math.max(0, L.fix - paidCon), dl: date(Y, 12, 28), over } : null, limit = mode === 0 ? { name: "Лимит самозанятого", max: L.npd } : mode < 5 ? { name: "Порог НДС", max: L.vat } : null; if (limit) limit.part = now.inc / limit.max;
const ahead = N(set.ahead) || 30, on = (y, m, d) => { const [a, b] = ymd(date(y, m, 1)); return date(a, b, Math.min(d, dim(a, b))); };
const pays = B.pay.filter(p => p.name && p.sum && (p.day || p.d)).map(p => {
const key = keyOf(p.name, p.word), hits = E.filter(e => e.sum && !plus(e.type) && e.h.includes(key)), q = { ...p, key, miss: [], old: 0 };
if (p.d) { const d = num(p.d); q.paid = hits.some(e => e.n >= d - 20); q.wait = !q.paid && d >= START; q.next = q.wait ? d : null; q.days = q.wait ? [d] : []; q.when = d; }
else {
const since = Math.max(START, p.since ? num(p.since) : 0), mine = !p.month || p.month === M, cur = on(Y, M, p.day);
for (let i = 3; i > 0; i--) { const [y, m] = ymd(date(Y, M - i, 1)), b = date(y, m, 1), d = on(y, m, p.day); if ((!p.month || p.month === m) && d >= since && (p.since || hits.some(e => e.n < b) || i === 1 && START >= b)) q.miss.push(d); q.miss.splice(0, hits.filter(e => e.y === y && e.m === m).length); }
const c = hits.filter(e => e.y === Y && e.m === M).length, rest = Math.max(0, q.miss.length + (mine && cur >= since ? 1 : 0) - c); q.miss.splice(0, c); q.old = q.miss.length; q.wait = rest > q.old; q.paid = c > 0 && !rest && mine;
q.next = q.wait ? cur : p.month ? date(Y + (p.month > M ? 0 : 1), p.month, p.day) : on(Y, M + 1, p.day); q.days = p.month ? [q.next] : (q.wait ? [0, 1, 2] : [1, 2, 3]).map(i => on(Y, M + i, p.day)); q.when = q.old ? q.miss.at(-1) : q.paid ? cur : q.next;
}
q.owed = p.sum * (q.old + q.days.filter(x => x <= T + ahead).length); q.state = q.old ? "late" : q.paid ? "paid" : !q.wait ? "later" : q.next < T ? "late" : q.next === T ? "today" : "soon";
q.label = q.old ? (q.old === 1 ? `Не оплачен за ${MONTHS[ymd(q.miss[0])[1] - 1]}` : `Не оплачен ${plural(q.old, "месяц", "месяца", "месяцев")}`) : q.paid ? "Оплачено" : q.next === null ? "Был до начала учёта" : !q.wait ? dayName(q.next) : { late: "Просрочено", today: "Сегодня", soon: q.next - T > 45 ? dayName(q.next) : q.next - T === 1 ? "Завтра" : `Через ${days(q.next - T)}` }[q.state]; return q;
});
const owPay = sum(pays, p => p.owed), hold = N(set.hold), free = r2(bal - owTax - owCon - owPay - hold);
const used = new Map(), inv = B.inv.filter(v => v.who && v.sum).map(v => {
const k = keyOf(v.who), id = `${k}|${v.sum}`; let done = !!v.paid, by = null; if (!done) { const i = used.get(id) || 0, hit = past.filter(e => e.type === "Доход" && e.sum === v.sum && e.h.includes(k)); used.set(id, i + 1); by = hit[i] || null; done = !!by; }
const till = v.till ? num(v.till) : null, late = !done && till !== null && till < T; return { ...v, done, by, until: till, late, state: done ? "paid" : late ? "late" : till === T ? "today" : till === null ? "none" : "soon", label: done ? "Оплачен" : late ? `Просрочен на ${days(T - till)}` : till === T ? "Ждём сегодня" : till === null ? "Ждём, срок не указан" : `Ждём до ${dayName(till)}` };
});
const wait = inv.filter(v => !v.done), owed = sum(wait, v => v.sum), late = sum(wait.filter(v => v.late), v => v.sum);
let b = bal, min = Infinity, minAt = T, neg = null; const road = []; for (let i = 0; i <= 60; i++) {
const x = T + i, at = z => (i ? z === x : z <= x); b += sum(wait.filter(v => v.until === x), v => v.sum) - sum(pays, p => p.sum * (p.days.filter(at).length + (i ? 0 : p.old))) - sum(terms.filter(t => t.pay && at(t.dl)), t => t.pay) - (fee && x === fee.dl ? fee.left : 0);
road.push({ n: x, v: b }); if (b < min - 1e-6) { min = b; minAt = x; } if (b < 0 && neg === null) neg = x;
}
const report = y => {
const Q = E.filter(e => e.type && e.y === y), row = f => { const m = MONTHS.map((_, i) => sum(Q.filter(e => e.m === i + 1 && f(e)), e => e.sum)); return { m, all: sum(m) }; }, zip = (a, b, f) => { const m = a.m.map((x, i) => f(x, b.m[i])); return { m, all: sum(m) }; };
const inc = row(e => e.type === "Доход"), exp = row(e => e.type === "Расход"), gross = zip(inc, exp, (a, c) => a - c), run = y < Y ? compute({ ...B, rec: B.rec.filter(r => r.d <= `${y}-12-31`) }, `${y}-12-31`).year.run : { m: MONTHS.map((_, i) => (y !== Y || date(Y, i + 2, 0) < START ? 0 : acc[i])) }; run.all = sum(run.m); const cats = (list, t) => [...new Set([...list, ...Q.filter(e => e.type === t).map(e => e.cat)])].map(name => ({ name, ...row(e => e.cat === name) }));
return { y, inc, exp, gross, run, net: zip(gross, run, (a, c) => a - c), paid: row(e => e.type === "Налог" || e.type === "Взнос"), me: row(e => e.type === "Себе"), other: zip(row(e => e.type === "Приход"), row(e => e.type === "Отдал"), (a, c) => a - c), end: { m: MONTHS.map((_, i) => { const z = date(y, i + 2, 0); return z < START || date(y, i + 1, 1) > T ? null : asof(z); }) }, incs: cats(INC, "Доход"), exps: cats([...EXP, ...B.cats.map(c => c.name)], "Расход"), some: Q.length > 0 };
};
const work_ = (n, y) => { const a = E.filter(e => e.p === n), f = (Q, t) => sum(Q.filter(e => e.type === t), e => e.sum), yr = a.filter(e => e.y === y), mo = a.filter(e => e.y === Y && e.m === M), inc = f(yr, "Доход"), exp = f(yr, "Расход"); return { name: n, inc, exp, profit: inc - exp, part: inc ? (inc - exp) / inc : null, month: f(mo, "Доход") - f(mo, "Расход"), n: a.filter(e => e.type).length }; };
const year = report(Y), i = M - 1, mo = { inc: year.inc.m[i], exp: year.exp.m[i], net: year.net.m[i], cats: year.exps.map(c => [c.name, c.m[i]]).filter(c => c[1]).sort((a, c) => c[1] - a[1]) }, first = E.length ? Math.min(Y, ...E.map(e => e.y)) : Y;
return { T, Y, M, D, ready, mode, ip, law: L, START, E, bal, now, taxNow, paid, paidCon, owTax, owCon, owPay, hold, ahead, free, take: Math.max(0, Math.floor(free / 100) * 100), ask, debt, terms, next, fee, limit, pays, inv, owed, late, road, min, minAt, neg, report, year, month: mo, first, projects: y => [...B.prj.map(p => ({ id: p.id, ...work_(p.name, y) })), work_("", y)], status: !ready ? "new" : free <= 0 ? "red" : "green" };
}
export function lastYear(B, todayStr) { const y = ymd(num(todayStr))[0] - 1; if (!B.set?.start || ymd(num(B.set.start))[0] > y) return null; return Math.round(compute({ ...B, rec: B.rec.filter(r => r.d <= `${y}-12-31`) }, `${y}-12-31`).owTax); }
