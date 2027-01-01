window.KOPUSHA={"base":"/kopusha/","db":"https://ataoekfjmbxjjdyzzlno.supabase.co","key":"sb_publishable_Z4Cikmt46ymevnUrQv6W-g_eYbe2kNF","ver":"bbee07395d","host":"maxonich1212.github.io","test":true};
(function () {
const C = window.KOPUSHA, B = C.base, real = window.fetch.bind(window), here = location.pathname.slice(B.length), app = here.startsWith("app/"), demo = here.startsWith("demo/app/"), UA = navigator.userAgent;
const box = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } }, mine = () => { try { return JSON.parse(box("kopusha-beta")) || {}; } catch { return {}; } };
const dev = () => { const os = /iPad/.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "iPad" : /iPhone/.test(UA) ? "iPhone" : /Android/.test(UA) ? (/Mobile/.test(UA) ? "Android" : "Планшет Android") : /Windows/.test(UA) ? "Windows" : /Mac OS/.test(UA) ? "Mac" : "Другое", br = /YaBrowser/.test(UA) ? "Яндекс" : /Edg/.test(UA) ? "Edge" : /OPR/.test(UA) ? "Opera" : /SamsungBrowser/.test(UA) ? "Samsung" : /CriOS|Chrome/.test(UA) ? "Chrome" : /Firefox|FxiOS/.test(UA) ? "Firefox" : /Safari/.test(UA) ? "Safari" : "внутри другого приложения"; return `${os}, ${br}`; };
const ver = () => document.querySelector("meta[name=ver]")?.content || C.ver, home = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
if (!here && (home || /[?&]k=/.test(location.search))) { location.replace(B + (home && mine().token ? "app/" : "dostup/") + (home ? location.search : "")); return; }
async function ask(act, data = {}, fn = "kopusha") {
const body = JSON.stringify({ act, token: mine().token || "", data }), r = await real(`${C.db}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" }, body, cache: "no-store", keepalive: body.length < 5000 && (act === "puls" || act === "step" || act === "web") });
if (!r.ok) return { code: 502, error: "Сервис не отвечает. Попробуй чуть позже." }; return (await r.json()) || {};
}
const akk = (act, data = {}) => ask(act, { ...data, entry: box("kopusha-vhod") || "" }, "kopusha_akk"), good = async p => { const r = await p; if (r.error) throw Object.assign(new Error(r.error), { code: r.code }); return r; };
const letter = async mail => { const r = await real(C.db + "/functions/v1/pochta", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mail, agree: true, texts: "beta-1" }), cache: "no-store" }); return good(r.json().catch(() => ({ code: 502, error: "Сервис писем не отвечает. Попробуй чуть позже." }))); };
const icon = async () => { const m = mine(); if (!m.acc) return `?k=${m.code}`; try { return `?k=${m.code}&p=${(await good(akk("icon"))).pass}`; } catch { return `?k=${m.code}`; } };
const out = (status, o, head = {}) => new Response(status === 204 ? null : o instanceof Uint8Array ? o : JSON.stringify(o), { status, headers: { "Content-Type": o instanceof Uint8Array ? "application/octet-stream" : "application/json", ...head } }), pass = (o, f) => (o.error ? out(o.code || 400, { error: o.error }) : f ? f(o) : out(200, o));
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)), to64 = b => { let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }, nice = c => c.slice(0, 4) + "-" + c.slice(4);
const PARTS = [["app", "Приложение", "На телефоне и компьютере, работает и без интернета"], ["pair", "Второй человек", "Общие записи с мужем, женой или мамой"], ["excel", "Таблица Excel", "Готовый файл с графиками, календарём и всеми записями"], ["delo", "Таблица для дела", "Доходы, налог и счета для ИП и самозанятых"]], ALL = { app: true, pair: true, excel: true, delo: true }, can = () => ({ ...ALL, ...mine().can }), learn = o => { if (o.can) box("kopusha-beta", JSON.stringify({ ...mine(), can: o.can })); };
const myname = () => box("kopusha-imya") || "", me = () => [{ who: 0, id: "me", name: myname() }];
async function sheet(what) {
const r = await real(`${B}files/${what}.bin`, { cache: "no-cache" }); if (!r.ok) throw new Error("Файл не нашёлся"); const b = new Uint8Array(await r.arrayBuffer()), k = await ask("file", { what }); if (k.error) throw Object.assign(new Error(k.error), { code: k.code }); const key = await crypto.subtle.importKey("raw", Uint8Array.from(k.key.match(/../g), x => parseInt(x, 16)), "AES-GCM", false, ["decrypt"]);
return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, key, b.slice(12)));
}
const LATER = t => async () => out(409, { error: t }), API = {
"/api/me": async () => { if (!mine().token) return out(401, { error: "Введи код" }); return pass(await ask("me"), o => { learn(o); if (app && !can().app) return out(401, { error: "Доступ закрыт" }); seen(o.talk); if (o.name && o.name !== myname()) box("kopusha-imya", o.name); if (app && o.mail && !o.acc && box("kopusha-zovu") !== new Date().toDateString()) { box("kopusha-zovu", new Date().toDateString()); setTimeout(() => dispatchEvent(new Event("beta-akk")), 1500); } return out(200, { ok: true, watch: true, who: 0, name: myname(), people: me(), mates: 0, tag: o.tag, can: can(), list: PARTS.map(([key, name, note]) => ({ key, name, note, open: can()[key] })) }); }); },
"/api/imya": async d => { const n = String(d.name || "").trim().slice(0, 40); if (!n) return out(400, { error: "Впиши имя" }); if (mine().acc) { const r = await akk("name", { name: n }); if (r.error) return out(r.code || 400, { error: r.error }); } box("kopusha-imya", n); return out(200, { ok: true, name: n }); },
"/api/puls": async d => pass(await ask("puls", d)),
"/api/ustroystva": async () => pass(await ask("me"), o => out(200, { who: 0, me: o.me, list: o.list, used: o.list.length, most: o.most, people: me(), place: 0 })),
"/api/ubrat": async d => pass(d.id ? await ask("drop", { id: d.id }) : { ok: true }),
"/api/priglasit": async () => { if (!can().pair) return out(403, { error: "Общий бюджет тебе пока не открыт" }); ask("step", { what: "para" }).catch(() => {}); return out(200, { code: nice(mine().code || "") }); },
"/api/klyuch": async () => out(200, { wrap: null, asks: [] }),
"/api/tablica": async () => { try { return out(200, await sheet("kopusha")); } catch { return out(404, { error: "Таблица не открылась. Введи код заново." }); } },
"/api/vyhod": async () => { await ask("leave").catch(() => {}); box("kopusha-beta", null); return out(200, { ok: true }); }, "/api/konec": async () => out(200, { ok: true }),
"/api/chek": async () => out(200, { off: true }), "/api/vhody": async () => out(200, { mail: false }),
"/api/zvonki": LATER("Напоминания скоро появятся"), "/api/order": LATER("Оплата откроется после бета-теста, сейчас деньги не спишутся."),
};
async function room(id, o) {
const h = new Headers(o.headers || {}); if ((o.method || "GET") !== "PUT") return pass(await ask("room_get", { id, have: h.get("X-Have") || "" }), r => (r.rev && !r.body ? out(204, null, { "X-Rev": String(r.rev) }) : out(200, r.body ? un64(r.body) : new Uint8Array(), { "X-Rev": String(r.rev || 0) })));
return pass(await ask("room_put", { id, rev: Number(h.get("X-Rev") || 0), body: to64(new Uint8Array(await new Response(o.body).arrayBuffer())) }));
}
window.fetch = function (path, o = {}) {
if (typeof path !== "string" || !path.startsWith("/api/")) return real(path, o); const p = path.split("?")[0]; if (p.startsWith("/api/room/")) return room(p.slice(10), o);
const f = API[p]; if (!f) return Promise.resolve(out(404, { error: "Здесь этого пока нет" })); let d = {}; try { d = JSON.parse(o.body || "{}"); } catch {  } return f(d);
};
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) n.startsWith("on") ? e.addEventListener(n.slice(2), v) : v !== false && v != null && e.setAttribute(n, v === true ? "" : v); e.append(...k.flat().filter(x => x != null && x !== "")); return e; };
let replies = 0, told = 0; const unread = () => replies > Number(box("kopusha-otvet") || 0);
function seen(n) { replies = n || 0; const fresh = unread(); if (app && fresh && told !== replies) { told = replies; dispatchEvent(new Event("beta-otvet")); } for (const b of document.querySelectorAll("[data-say]")) { b.classList.toggle("new", fresh); if (b.dataset.was === undefined) b.dataset.was = b.textContent; b.textContent = fresh ? "Тебе ответили" : b.dataset.was; } }
const when = t => new Date(t * 1000).toLocaleString("ru", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), HINTS = ["Сломалось: ", "Непонятно: ", "Не хватает: ", "Понравилось: "], TABS = { hello: "Три вопроса", day: "Сегодня", list: "Записи", cal: "Календарь", mon: "Месяц", plan: "План", pay: "Платежи", goal: "Цели", debt: "Долги", lim: "Бюджет", year: "Год", todo: "Дела", hab: "Привычки", words: "Слова", more: "Настройки", rest: "Прочее", bday: "Дело: главная", blist: "Дело: записи", binv: "Счета", bpay: "Дело: платежи", btax: "Налоги", brep: "Отчёт", bprj: "Проекты", btodo: "Дело: дела", bword: "Дело: слова", bmore: "Дело: настройки", brest: "Дело: прочее" };
function say() {
if (!mine().token) { location.href = B + "dostup/"; return; } let d = document.querySelector("#say-d"); if (d) d.remove();
const list = el("div", { class: "b-talk" }), text = el("textarea", { rows: 4, maxlength: 1400, placeholder: "Можно коротко, как другу", "aria-label": "Сообщение в поддержку" }), msg = el("p", { class: "b-msg", role: "status" }), go = el("button", { class: "btn main wide" }, "Отправить"), tab = document.querySelector("#view")?.dataset.tab || "", from = app ? `экран «${TABS[tab] || tab || "Сегодня"}», ` : "";
const show = t => { list.replaceChildren(...t.map(m => el("div", { class: m.who === "man" ? "me" : "he" }, el("p", {}, m.text), el("small", {}, `${m.who === "man" ? "ты" : "поддержка"}, ${when(m.at)}`)))); list.hidden = !t.length; list.scrollTop = list.scrollHeight; };
const form = el("form", { onsubmit: async e => { e.preventDefault(); const t = text.value.trim(); if (t.length < 2) return void (msg.textContent = "Напиши пару слов"); go.disabled = true; msg.textContent = ""; try { const r = await ask("say", { text: `${t}\n(${from}версия ${ver()})` }); if (r.error) throw new Error(r.error); text.value = ""; box("kopusha-pishu", null); show(r.talk); msg.textContent = "Дошло, спасибо!"; } catch (x) { msg.textContent = /fetch|network|load/i.test(x.message) ? "Нет связи. Текст на месте, отправь чуть позже." : x.message; } go.disabled = false; } }, el("div", { class: "b-chips" }, HINTS.map(t => el("button", { type: "button", onclick: () => { text.value = t + text.value.replace(/^(Сломалось|Непонятно|Не хватает|Понравилось): /, ""); text.focus(); } }, t.replace(": ", "")))), text, msg, go);
text.value = box("kopusha-pishu") || ""; text.addEventListener("input", () => box("kopusha-pishu", text.value || null));
d = el("dialog", { id: "say-d", class: "b-d", "aria-labelledby": "say-h", onclick: e => { if (e.target === d) d.close(); } }, el("div", { class: "b-in" }, el("div", { class: "b-top" }, el("h2", { id: "say-h", tabindex: "-1", autofocus: true }, "Поддержка"), el("button", { class: "b-x", type: "button", "aria-label": "Закрыть", onclick: () => d.close() }, "×")), el("p", { class: "b-mute" }, "Что сломалось, что непонятно, чего не хватает. Ответим здесь же."), list, form));
list.hidden = true; document.body.append(d); d.showModal(); import("/kopusha/live.js").then(m => m.hold(d)).catch(() => {}); ask("talk").then(r => { if (r.talk) { show(r.talk); box("kopusha-otvet", String(r.talk.filter(m => m.who === "boss").length)); seen(replies); } }).catch(() => {});
}
window.beta = { can, learn, ask, akk: (act, data) => good(akk(act, data)), letter, icon, say, fresh: unread, sheet, box, mine, home, base: B, nice, dev,
oops: o => { ask("oops", { ...o, dev: dev() }).catch(() => {}); },
enter: async code => { const entry = box("kopusha-vhod") || "", r = await good(ask("code", { code, dev: dev(), ver: ver(), src: box("kopusha-otkuda") || "", entry })); box("kopusha-beta", JSON.stringify({ token: r.token, code: r.code, tag: r.tag, can: r.can, acc: !!entry })); box("kopusha-vhod", null); if (r.name) box("kopusha-imya", r.name); return r; } };
const PAGE = demo ? "demo" : { "": "home", "telefon/": "telefon", "excel/": "excel", "delo/": "delo", "demo/": "demo", "dostup/": "vhod" }[here], test = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !box("kopusha-proba");
if (PAGE && !app && !test) {
let last = Date.now(), touched = last, W = { sec: 0, taps: 0, btn: {}, n: demo ? 0 : 1 }; const still = PAGE === "demo" ? 3e5 : 6e4, tick = left => { const t = Date.now(), d = t - last; last = t; if (!demo && (document.visibilityState === "visible" || left === true) && t - touched < still && d < 3e4) W.sec += d / 1000; };
const send = left => { tick(left); if (box("tiho") || (W.sec < 1 && !W.taps)) return; const w = W; W = { sec: 0, taps: 0, btn: {}, n: 0 }; ask("web", { page: PAGE, sec: Math.round(w.sec), taps: w.taps, btn: w.btn, n: w.n }).catch(() => {}); };
for (const e of ["pointerdown", "keydown", "scroll"]) addEventListener(e, () => { tick(); touched = Date.now(); }, { passive: true, capture: true });
addEventListener("click", e => { W.taps++; const b = !demo && PAGE !== "vhod" && e.target.closest?.("a, button, summary"), t = b && (b.dataset.buy ? `Купить: ${(b.dataset.name || b.dataset.buy).replace("«Копуша» ", "").split(",")[0]}` : b.getAttribute("aria-label") || b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40); if (t && (W.btn[t] || Object.keys(W.btn).length < 12)) W.btn[t] = (W.btn[t] || 0) + 1; }, { passive: true, capture: true });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(true); else last = touched = Date.now(); }); addEventListener("pagehide", send); setInterval(tick, 5e3); setInterval(() => document.visibilityState === "visible" && send(), 6e4);
}
if (app && !mine().token) { location.replace(B + "dostup/" + location.search + location.hash); return; }
document.addEventListener("DOMContentLoaded", () => {
for (const b of document.querySelectorAll("[data-say]")) { b.addEventListener("click", say); b.hidden = !mine().token; } if (demo) return; if (mine().token || box("kopusha-vhod")) for (const a of document.querySelectorAll("[data-code]")) a.textContent = "Моя Копуша";
const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), src = (new URLSearchParams(location.search).get("s") || "").toLowerCase(); if (/^[a-z0-9_-]{1,20}$/.test(src) && !box("kopusha-otkuda")) box("kopusha-otkuda", src);
try {
if (app) { const k = "a" + new Date().toDateString(); if (box("kopusha-den") !== k) { box("kopusha-den", k); ask("step", { what: home ? "home" : "app" }).catch(() => {}); } }
else { if (mine().token) ask("me").then(o => { learn(o); seen(o.talk); }).catch(() => {}); if (!local && !sessionStorage.getItem("byl")) { sessionStorage.setItem("byl", "1"); ask("visit", { src }).catch(() => {}); } }
} catch {  }
});
})();
