import * as C from "./core.js";
const WD = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"], calm = matchMedia("(prefers-reduced-motion: reduce)");
export const short = x => x >= 1e6 ? `${(x / 1e6).toFixed(1).replace(".0", "").replace(".", ",")}м` : x >= 99500 ? `${Math.round(x / 1e3)}к` : x >= 1e3 ? `${(x / 1e3).toFixed(x < 9950 ? 1 : 0).replace(".0", "").replace(".", ",")}к` : String(Math.round(x));
export const dm = n => { const [, m, d] = C.ymd(n); return `${d} ${C.MONTHS_OF[m - 1].slice(0, 3)}`; };
export function stretch({ from, to, side }, n) { if (side === "from") return { from: n, to: to === null || to < n ? n : to, side: "to" }; return n < from ? { from: n, to: from, side: "from" } : { from, to: n, side: "from" }; }
export function span(a, b, T) { const [y, m, d] = C.ymd(a), [Y, M, D] = C.ymd(b), now = C.ymd(T)[0], yr = (y !== now || Y !== now) ? ` ${Y}` : ""; if (a === b) return C.dayName(a) + yr; if (y === Y && m === M) return `${d}–${D} ${C.MONTHS_OF[M - 1]}${yr}`; return `${C.dayName(a)}${y !== Y ? ` ${y}` : ""} – ${C.dayName(b)}${yr}`; }
export const presets = (T, first) => { const [y, m] = C.ymd(T); return [["Сегодня", T, T], ["7 дней", T - 6, T], ["Этот месяц", C.date(y, m, 1), T], ["Прошлый месяц", C.date(y, m - 1, 1), C.date(y, m, 0)], ["Всё время", Math.min(first, T), T]]; };
export function month(h, { T, spent, max = Infinity, at, get, tap }) {
let [Y, M] = C.ymd(at ?? T); const title = h("b", {}), grid = h("div", { class: "doors" }), arrow = (t, l, k) => h("button", { type: "button", class: "round", "aria-label": l, onclick: () => turn(k) }, t), next = arrow("›", "Следующий месяц", 1), top = Math.max(1, ...spent.values());
function draw(way = 0) {
[Y, M] = C.ymd(C.date(Y, M, 1)); const s = get(), one = C.date(Y, M, 1), L = C.dim(Y, M), name = C.MONTHS[M - 1]; title.textContent = `${name[0].toUpperCase()}${name.slice(1)} ${Y}`; next.disabled = C.date(Y, M + 1, 1) > max;
grid.replaceChildren(...WD.map(w => h("i", { "aria-hidden": "true" }, w)), ...Array.from({ length: (one + 3) % 7 }, () => h("s", {})), ...Array.from({ length: L }, (_, i) => {
const n = one + i, v = spent.get(n) || 0, a = n === s.from, z = n === s.to, b = h("button", { type: "button", disabled: n > max, class: ["door", v && "has", n === T && "now", (a || z) && "tip", n > s.from && n < s.to && "in", s.to > s.from && (a ? "first" : z ? "last" : "")].filter(Boolean).join(" "), "aria-pressed": String(n >= s.from && n <= s.to), "aria-label": `${C.dayName(n)}${v ? `, ушло ${C.rub(v)}` : ""}`, onclick: () => { tap(n); draw(); swing(n); } }, h("b", {}, String(i + 1)), h("small", {}, v ? short(v) : "")); b.dataset.n = n; if (v) b.style.setProperty("--v", (.12 + .5 * Math.sqrt(v / top)).toFixed(2)); return b;
}));
if (way && !calm.matches) grid.animate([{ opacity: 0, transform: `translateX(${way * 26}px)` }, { opacity: 1, transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });
}
const turn = k => { M += k; draw(k); };
function swing(n) { const b = grid.querySelector(`[data-n="${n}"]`); b?.focus({ preventScroll: true }); if (b && !calm.matches) b.animate([{ transform: "perspective(240px) rotateY(0)" }, { transform: "perspective(240px) rotateY(-58deg)", offset: .35 }, { transform: "perspective(240px) rotateY(0)" }], { duration: 520, easing: "cubic-bezier(.3,1.2,.5,1)" }); }
draw(); return { el: h("div", { class: "cal" }, h("div", { class: "calhead" }, arrow("‹", "Предыдущий месяц", -1), title, next), grid), show: n => { const k = Y * 12 + M; [Y, M] = C.ymd(n); draw(Math.sign(Y * 12 + M - k)); } };
}
