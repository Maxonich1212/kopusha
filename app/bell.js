import * as C from "./core.js";
const EVE = ["Запиши траты за сегодня, это минута.", "Что сегодня купили? Одной строкой: «кофе 250, такси 480».", "Пара слов сейчас, и завтра сумма на день будет точной.", "День почти закончился. Осталось записать траты."];
export function plan(S, now, { eve, morn, who = "", hide = false }) {
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, today = iso(now), T = C.num(today), R = C.compute(S, today), out = {}, rub = x => `${Math.round(x).toLocaleString("ru-RU").replace(/\s/g, "\u00a0")}\u00a0₽`; if (!R.ready) return out;
const put = (n, hour, t, b) => { const [y, m, d] = C.ymd(n), at = Math.floor(new Date(y, m - 1, d, hour).getTime() / 1000); if (at > now.getTime() / 1000 + 60) out[at] = { t, b }; };
if (eve) for (const i of [0, 1, 2, 3, 4, 5, 6, 9, 14, 21]) if (i || !S.rec.some(r => r.d === today && (!who || !r.who || r.who === who))) put(T + i, eve, "Как прошёл день?", EVE[(T + i) % 4]);
if (morn) for (let n = T; n <= T + 40; n++) {
const [y, m, d] = C.ymd(n), say = [], names = l => l.slice(0, 2).join(", ") + (l.length > 2 ? ` и ещё ${l.length - 2}` : ""), on = k => R.pays.filter(p => { const [a, b] = C.ymd(k), last = C.dim(a, b); if (p.month && p.month !== b) return false; if (k !== C.date(a, b, Math.min(p.day, last)) || p.since && k < C.num(p.since) || p.till && k > C.num(p.till)) return false; return p.wait || b !== C.ymd(T)[1] || a !== C.ymd(T)[0]; });
const one = p => (hide ? "" : `${p.name} ${rub(p.sum)}`), a = on(n), b = on(n + 1), debt = k => R.debts.filter(x => x.net && x.when === k);
if (a.length) say.push(hide ? "Сегодня платёж по плану" : `Сегодня платёж: ${names(a.map(one))}`); if (b.length) say.push(hide ? "Завтра платёж по плану" : `Завтра платёж: ${names(b.map(one))}`);
for (const x of [...debt(n), ...debt(n + 1)]) { const day = x.when === n ? "Сегодня" : "Завтра"; say.push(hide ? `${day} срок по долгу` : x.net > 0 ? `${day} вернёт долг ${x.name}, ${rub(x.net)}` : `${day} вернуть долг: ${x.name}, ${rub(-x.net)}`); }
const todo = S.todo.filter(t => !t.done && t.d === C.iso(n) && (!t.who || !who || t.who === who)); if (todo.length) say.push(hide ? `Дел на сегодня: ${todo.length}` : `Дела: ${names(todo.map(t => t.text))}`);
if (d === 1 && n > T) { const p = C.ymd(n - 1); if (n - 1 - T < 31 && S.rec.length) say.push(`Готовы итоги месяца: ${C.MONTHS[p[1] - 1]}`); }
if (say.length) put(n, morn, a.length || b.length ? "Платежи по плану" : "Доброе утро", say.slice(0, 3).join(". ") + ".");
}
return out;
}
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export default ({ h, open, close, form, toast, kv, D, draw, owner, api, ui }) => {
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), mute = t => h("p", { class: "mute" }, t), can = () => "PushManager" in window && "Notification" in window && "serviceWorker" in navigator;
const reg = () => navigator.serviceWorker.getRegistration("/kopusha/app/"), LIST = (a, none) => [...a.map(x => [x, `${x}:00`]), [0, none]];
async function sync(force) {
const b = await kv.get("bell"); if (!b?.on || !can()) return; const hide = !!(await kv.get("lock")), notes = plan(D.S, new Date(), { ...b, who: owner(), hide }), times = Object.keys(notes).join(); await kv.set("notes", notes);
if (!force && times === b.sent) return; const r = await reg(), s = await r?.pushManager.getSubscription(); if (!s) return; await api("/api/zvonki", { url: s.endpoint, times }); await kv.set("bell", { ...(await kv.get("bell")), sent: times });
}
async function join() { const { key } = await api("/api/zvonki"), r = await reg(); if (!r?.active) throw new Error("Приложение ещё устанавливается, попробуй через минуту"); let s = await r.pushManager.getSubscription(); if (s && b64(s.options.applicationServerKey || new ArrayBuffer(0)) !== key) { await s.unsubscribe(); s = null; } return s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) }); }
async function on(o) {
if (!o.eve && !o.morn) return off(); if (await Notification.requestPermission() !== "granted") return deny();
try { await join(); } catch (e) { return open("Напоминания", h("p", {}, /интернет|попробуй/i.test(e.message) ? e.message : "Браузер не дал включить уведомления. Чаще всего они выключены в его настройках или в настройках телефона."), h("button", { class: "btn main wide", onclick: screen }, "Попробовать снова")); }
await kv.set("bell", { on: true, eve: o.eve, morn: o.morn }); ui.bell = true; try { await sync(true); toast("Напоминания включены"); } catch (e) { await kv.set("bell", { on: false, eve: o.eve, morn: o.morn }); ui.bell = false; toast(e.message); } close(); draw();
}
async function off() { const b = await kv.get("bell"); await kv.set("bell", { ...b, on: false, sent: "" }); await kv.del("notes"); ui.bell = false; try { await api("/api/zvonki", { url: "" }); const s = await (await reg())?.pushManager.getSubscription(); await s?.unsubscribe(); } catch {  } close(); draw(); toast("Напоминания выключены"); }
const deny = () => open("Уведомления запрещены", h("p", {}, apple ? "Открой «Настройки» телефона, «Уведомления», «Копуша» и включи «Допуск уведомлений»." : "Нажми на значок слева от адреса сайта и разреши уведомления. Если Копуша стоит на экране телефона, подержи палец на её значке и открой «О приложении», «Уведомления»."), h("button", { class: "btn main wide", onclick: screen }, "Готово, попробовать снова"));
async function example() { const r = await reg(); if (Notification.permission !== "granted" || !r) return toast("Сначала включи напоминания"); await r.showNotification("Как прошёл день?", { body: EVE[1], icon: "/kopusha/icon-192.png", tag: "kopusha", lang: "ru" }); }
async function screen() {
if (!can()) return open("Напоминания", h("p", {}, apple && !navigator.standalone ? "На iPhone напоминания приходят, когда Копуша стоит на экране «Домой»." : "Этот браузер не умеет показывать уведомления."), mute(apple && !navigator.standalone ? "Открой её в Safari, нажми «Поделиться» и «На экран „Домой“». Потом включи напоминания уже там." : "Попробуй Chrome, Яндекс, Edge или Safari."), h("button", { class: "btn main wide", onclick: close }, "Понятно"));
const b = (await kv.get("bell")) || {}; form("Напоминания", [["eve", "Вечером записать траты", { seg: LIST([20, 21, 22], "Не надо") }, b.eve ?? 21], ["morn", "Утром о платежах, долгах и делах", { seg: LIST([8, 9, 10], "Не надо") }, b.morn ?? 9]], o => { on(o); }, null, b.on ? "Сохранить" : "Включить",
[mute("Если траты записаны днём, вечером Копуша молчит. Утром пишет, только если есть о чём."), b.on ? h("div", { class: "links" }, h("button", { class: "link", type: "button", onclick: example }, "Показать пример"), h("button", { class: "link", type: "button", onclick: off }, "Выключить")) : ""]);
}
async function wake() { const b = await kv.get("bell"); if (!b?.on || !can() || Notification.permission !== "granted") return; const { on: there } = await api("/api/zvonki"); if (!there || !(await (await reg())?.pushManager.getSubscription())) await join(); await sync(!there); }
return { screen, sync, wake };
};
