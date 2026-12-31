const UA = navigator.userAgent, droid = /Android/.test(UA), ios = !droid && (/iPhone|iPad|iPod/.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
export const home = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true, os = ios ? "ios" : droid ? "droid" : "";
export function browser(ua = UA) {
const a = /Android/.test(ua); if (/Telegram|FBAN|FBAV|Instagram|VKAndroidApp|VKiOS|VKClient|OKApp|Viber|WhatsApp|musical_ly|BytedanceWebview|TikTok|GSA\//i.test(ua) || (a && /; wv\)/.test(ua)) || (/iPhone|iPad/.test(ua) && !/Safari\//.test(ua))) return "inside";
return /YaBrowser|YaApp|YaSearch/.test(ua) ? "yandex" : /SamsungBrowser/.test(ua) ? "samsung" : /FxiOS|Firefox/.test(ua) ? "firefox" : /CriOS/.test(ua) ? "chrome" : a ? "chrome" : "safari";
}
export const safari = (ua = UA) => Number((ua.match(/Version\/(\d+)/) || [])[1] || 0);
const I = {
menu: "M4 7h16M4 12h16M4 17h9", more: "M6 12h.01M12 12h.01M18 12h.01", dots: "M12 5.500h.01M12 12h.01M12 18.500h.01", share: "M12 15V4M8.200 7.500 12 3.700l3.800 3.800M8 10.500H6.700A1.700 1.700 0 0 0 5 12.200v6.600a1.700 1.700 0 0 0 1.700 1.700h10.600a1.700 1.700 0 0 0 1.700-1.700v-6.600a1.700 1.700 0 0 0-1.700-1.700H16",
plus: "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM12 8.500v7M8.500 12h7", down: "M6 9.500l6 6 6-6", get: "M12 4v10.500M8 11l4 4 4-4M5 19.500h14", back: "M14.500 6 9 12l5.500 6", tabs: "M8 8h11v11H8zM5 16V5h11", again: "M18.500 12a6.500 6.500 0 1 1-2-4.700M18.500 4v4h-4", out: "M13 5h6v6M19 5l-8 8M17 14v5H5V7h5" };
function el(tag, cls, ...kids) { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== "")); return e; }
function ic(k, on) { const n = "http://www.w3.org/2000/svg", s = document.createElementNS(n, "svg"), p = document.createElementNS(n, "path"); s.setAttribute("viewBox", "0 0 24 24"); p.setAttribute("d", I[k]); s.append(p); return el("i", (on ? "on" : "") + (/dots|more/.test(k) ? " dots" : ""), s); }
const PIC = {
ios: () => el("span", "e-bar", ic("back"), el("span", "", ic("menu", 1), el("b", "", "Копуша"), ic("again")), ic("tabs")), ios26: () => el("span", "e-bar", ic("back"), el("span", "", el("b", "", "Копуша"), ic("again")), ic("more", 1)), low: () => el("span", "e-bar flat", ic("back"), ic("share", 1), ic("tabs")), top: () => el("span", "e-bar", el("span", "", el("b", "", "Копуша"), ic("share", 1))),
dots: () => el("span", "e-bar", el("span", "", el("b", "", "Копуша")), ic("tabs"), ic("dots", 1)), lines: () => el("span", "e-bar flat", ic("back"), ic("tabs"), ic("menu", 1)),
row: (k, t) => el("span", "e-row", ic(k), t), btn: t => el("span", "e-btn", t), web: () => el("span", "e-row", "Открыть как веб-приложение", el("i", "e-on")) };
export function steps(sys, br, ver) {
const S = () => [PIC.row("share", "Поделиться"), "Выбери «Поделиться»"], M = () => [PIC.row("down", "Показать больше"), "Нажми «Показать больше»", "Стрелка вниз справа. Нет её? Просто листай список вниз."], O = () => [PIC.row("plus", "Добавить на экран «Домой»"), "Выбери «Добавить на экран „Домой“»"], A = () => [PIC.web(), "Нажми «Добавить»", "Она справа сверху. Переключатель «Открыть как веб-приложение» оставь включённым."];
if (sys === "ios") return br === "chrome" ? [[PIC.top(), "Нажми «Поделиться» справа от адреса"], M(), O(), [PIC.btn("Добавить"), "Нажми «Добавить»"]] : br === "yandex" ? [[PIC.lines(), "Открой меню внизу справа"], [PIC.row("plus", "Добавить ярлык на телефон"), "Выбери «Добавить ярлык на телефон»"], O(), [PIC.btn("Добавить"), "Нажми «Добавить»"]]
: ver && ver < 26 ? [[PIC.low(), "Нажми «Поделиться» внизу экрана"], [PIC.row("plus", "На экран «Домой»"), "Пролистай вниз и выбери «На экран „Домой“»"], [PIC.btn("Добавить"), "Нажми «Добавить»", "Она справа сверху."]] : [ver === 26 ? [PIC.ios26(), "Нажми три точки справа от адреса", "Видишь сразу «Поделиться»? Нажми её."] : [PIC.ios(), "Нажми значок слева от адреса", "Вместо него «Поделиться» или три точки? Нажми их."], S(), M(), O(), A()];
if (br === "samsung") return [[PIC.lines(), "Открой меню внизу справа"], [PIC.row("plus", "Добавить страницу в"), "Выбери «Добавить страницу в»"], [PIC.row("get", "Главный экран"), "Потом «Главный экран» и «Добавить»"]];
if (br === "yandex") return [[PIC.dots(), "Нажми три точки или три полоски"], [PIC.row("plus", "Добавить ярлык на рабочий стол"), "Выбери «Добавить ярлык на рабочий стол»", "Пункт ниже по списку."], [PIC.btn("Добавить"), "Нажми «Добавить»"]];
if (br === "firefox") return [[PIC.dots(), "Нажми три точки рядом с адресом"], [PIC.row("get", "Установить"), "Выбери «Установить»", "Или «Добавить на главный экран»."], [PIC.btn("Добавить"), "Подтверди"]];
return [[PIC.dots(), "Нажми три точки рядом с адресом"], [PIC.row("get", "Установить и создать ярлык"), "Выбери «Установить и создать ярлык»", "В старом Chrome этот пункт называется «Добавить на главный экран»."], [PIC.btn("Установить"), "Нажми «Установить»", "Телефон переспросит, нажми ещё раз."]];
}
let ask = null; const wait = new Set(), tell = () => { for (const f of wait) f(); };
addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; tell(); }); addEventListener("appinstalled", () => { ask = null; done = true; tell(); }); let done = false;
export const canAsk = () => !!ask, installed = () => done, onChange = f => { wait.add(f); return () => wait.delete(f); };
function bar() { if (document.querySelector("meta[name=apple-mobile-web-app-status-bar-style]")) return; const m = document.createElement("meta"); m.name = "apple-mobile-web-app-status-bar-style"; m.content = "black-translucent"; document.head.append(m); }
async function splash() {
if (document.querySelector("link[rel=apple-touch-startup-image]")) return; const link = document.createElement("link"); link.rel = "apple-touch-startup-image";
try {
const i = new Image(); i.src = "/kopusha/icon-512.png"; await i.decode(); const k = devicePixelRatio, w = Math.min(screen.width, screen.height) * k, H = Math.max(screen.width, screen.height) * k, c = document.createElement("canvas"), g = c.getContext("2d"), s = 120 * k, x = (w - s) / 2, y = (H - s) / 2; c.width = w; c.height = H;
g.fillStyle = "#E9EAF8"; g.fillRect(0, 0, w, H); g.beginPath(); g.roundRect(x, y, s, s, 28 * k); g.clip(); g.drawImage(i, x, y, s, s); link.href = c.toDataURL("image/png"); document.head.append(link);
} catch {  }
}
export function guide({ more } = {}) {
if (os === "ios" && !home) { splash(); if (safari() >= 27) bar(); } let sys = os || "ios"; const box = el("div", "e-guide"), here = browser(), ver = safari();
const draw = () => {
const mine = sys === os, br = mine ? here : sys === "ios" ? "safari" : "chrome", kids = []; if (!os) { const pick = el("div", "e-pick", [["ios", "iPhone"], ["droid", "Android"]].map(([k, t]) => { const b = el("button", k === sys ? "on" : "", t); b.type = "button"; b.setAttribute("aria-pressed", String(k === sys)); b.addEventListener("click", () => { sys = k; draw(); }); return b; })); pick.setAttribute("role", "group"); pick.setAttribute("aria-label", "Телефон"); kids.push(pick, el("p", "e-note", "Открой Копушу на телефоне и сделай так:")); }
if (done) { box.replaceChildren(el("p", "e-ok", "Готово! Значок Копуши уже на экране, открывай её оттуда.")); return; }
if (ask) { const b = el("button", "btn main wide", os ? "Поставить на экран" : "Поставить на компьютер"); b.type = "button"; b.addEventListener("click", async () => { const e = ask; ask = null; b.disabled = true; try { await e.prompt(); const r = await e.userChoice; if (r?.outcome === "accepted") done = true; } catch {  } tell(); }); kids.unshift(b, el("p", "e-note", os ? "Телефон переспросит, нажми «Установить». Больше ничего не нужно." : "Откроется своим окном, без вкладок.")); if (os) { box.replaceChildren(...kids); return; } }
if (mine && br === "inside") kids.push(el("p", "e-warn", "Сейчас Копуша открыта внутри другого приложения, оттуда её на экран не поставить."), el("ol", "e-steps", li(sys === "ios" ? [PIC.row("out", "Открыть в Safari"), "Нажми значок компаса или «Открыть в Safari»"] : [PIC.row("out", "Открыть в браузере"), "Нажми три точки и «Открыть в браузере»"]), li([PIC.row("plus", "На экран"), "Там снова открой эту инструкцию"])));
else {
if (mine && br === "yandex" && sys === "droid") kids.push(el("p", "e-warn", "Яндекс Браузер ставит только ярлык: сверху останется адрес. Чтобы Копуша открылась как приложение, зайди на эту страницу в Chrome."));
kids.push(el("ol", "e-steps", steps(sys, br, mine ? ver : 0).map(li)));
if (sys === "droid") kids.push(el("p", "e-note", "Xiaomi, Redmi или POCO и значок не появился? Открой настройки телефона, «Приложения», свой браузер, «Другие разрешения» и включи «Ярлыки рабочего стола»."));
}
const m = more?.(sys, mine); if (m) kids.push(m); box.replaceChildren(...kids);
};
const li = ([p, t, n]) => { p.setAttribute("aria-hidden", "true"); return el("li", "", p, el("b", "", t), n ? el("small", "", n) : ""); };
draw(); wait.add(() => box.isConnected && draw()); return box;
}
