const TEXT = "Веду деньги в Копуше. Пишу «кофе 250», и она сразу говорит, сколько ещё можно потратить сегодня. Посмотри демо:", home = new URL("../", import.meta.url).href.replace(/demo\/$/, "");
export default ({ h, open, toast, kv, ui, me, R, D, draw }) => {
const btn = (t, f, c = "") => h("button", { type: "button", class: `btn wide ${c}`, onclick: f }, t), url = () => `${home}?s=drug${/^[a-z0-9]{1,10}$/.test(me()?.tag || "") ? "-" + me().tag : ""}`, phone = matchMedia("(pointer: coarse)").matches && !!navigator.share;
const done = () => { ui.told = { ...ui.told, done: 1 }; kv.set("told", ui.told); };
async function send(text = TEXT) {
if (phone) { try { await navigator.share({ title: "Копуша", text, url: url() }); done(); return; } catch (e) { if (e.name === "AbortError") return; } }
try { await navigator.clipboard.writeText(`${text} ${url()}`); done(); toast("Скопировано. Вставь другу в сообщение"); } catch { toast("Не скопировалось. Покажи другу код с экрана"); }
}
async function code() { const { make } = await import("./qrmake.js"), { n, cells } = make(url()); let d = ""; cells.forEach((v, i) => { if (v) d += `M${i % n} ${i / n | 0}h1v1h-1z`; }); const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg"), p = document.createElementNS(NS, "path"); s.setAttribute("viewBox", `-3 -3 ${n + 6} ${n + 6}`); s.setAttribute("role", "img"); s.setAttribute("aria-label", "Код со ссылкой на сайт Копуши"); p.setAttribute("d", d); s.append(p); return h("div", { class: "qr" }, s); }
async function screen() {
const box = h("div", {}); open("Рассказать другу", h("p", { class: "mute" }, "Друг попадёт на сайт и сможет потыкать демо, регистрация не нужна. Твоих записей и сумм в ссылке нет."), btn(phone ? "Отправить ссылку" : "Скопировать ссылку", () => send(), "main"), h("p", { class: "mute mid gap" }, "Друг рядом? Пусть наведёт камеру"), box);
try { box.replaceChildren(await code()); } catch { box.previousElementSibling?.remove(); }
}
function card() {
const t = ui.told; if (!t || t.done || R().status !== "green" || R().E.filter(e => e.sum).length < 10 || R().T - Math.min(...R().E.map(e => e.n)) < 7) return ""; if (!t.at) { t.at = R().T; kv.set("told", t); } if (R().T - t.at > 2) return "";
return h("section", { class: "card recap-c tell" }, h("button", { class: "grow", onclick: screen }, h("b", { class: "t" }, "Нравится Копуша?"), h("span", { class: "mute" }, "Расскажи тому, кто вечно спрашивает, куда делись деньги")), h("button", { class: "round", "aria-label": "Убрать", onclick: () => { done(); draw(); } }, "×"));
}
return { send, screen, card, line: () => url() };
};
