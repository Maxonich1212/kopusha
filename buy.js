import { $, call, keep, rub, el } from "/kopusha/shared.js"; import { signin } from "/kopusha/account.js"; import { hold } from "/kopusha/live.js";
const p = new URLSearchParams(location.search), s = p.get("s"), mem = { get: k => { try { return sessionStorage.getItem(k) || ""; } catch { return ""; } }, set: (k, v) => { try { v ? sessionStorage.setItem(k, v) : sessionStorage.removeItem(k); } catch {  } } }; if (s) mem.set("s", s.slice(0, 16));
const box = hold($("#buy")), msg = $("#buymsg"), plus = $("#plus"), agree = $("#agree"), go = $("#buygo"), form = $("#buyform"), door = $("#buyin"), both = document.querySelector('[data-buy="home"]')?.dataset; let one = {}, fix = null;
const row = $("#mailrow"), post = $("#buymail"); let guest = !keep("in");
const show = () => { const d = fix || (plus.checked && both ? both : one); $("#buyname").textContent = d.name; $("#buyprice").textContent = rub(d.price); $("#buywas").hidden = !d.was; $("#buywas").textContent = d.was ? rub(d.was) : ""; $("#plusrow").hidden = !one.more || !!fix; if (row) row.hidden = !guest || !d.file; return d; };
const say = (t, good) => { msg.textContent = t; msg.classList.toggle("bad", !good); };
function open(b, ticks = {}) { one = b.dataset; fix = null; plus.checked = !!ticks.plus; $("#plusname").textContent = one.plus || ""; $("#plusprice").textContent = one.more ? `+${rub(one.more)}` : ""; msg.textContent = ""; agree.checked = true; go.disabled = !agree.checked; form.hidden = false; door.hidden = true; show(); if (!box.open) box.showModal(); }
for (const b of document.querySelectorAll("[data-buy]")) b.addEventListener("click", () => open(b));
plus.addEventListener("change", () => { fix = null; msg.textContent = ""; show(); }); agree.addEventListener("change", () => (go.disabled = !agree.checked)); $("#buyno").addEventListener("click", () => box.close()); box.addEventListener("click", e => { if (e.target === box) box.close(); });
async function pay() {
const d = show(), ask = !!row && !row.hidden, email = ask ? post.value.trim() : undefined; msg.textContent = ""; if (ask && !/^\S+@\S+\.\S+$/.test(email)) { say(email ? "Проверь адрес почты" : "Впиши почту, на неё придёт чек"); return post.focus(); } go.disabled = true;
try { const o = await (await call("/api/order", { product: d.buy, price: +d.price, agree: agree.checked, src: mem.get("s"), email })).json(); mem.set("buy"); keep("zakaz", o.claim); location.href = o.pay; }
catch (x) { go.disabled = false; if (x.need === "mail" && row) { guest = true; show(); say(x.message); return post.focus(); } if (x.need) return login(); if (x.price) { fix = { buy: d.buy, price: x.price, name: x.name, file: d.file }; show(); } say(x.message, x.price || x.have); if (x.have) msg.append(" ", el("a", { href: "/kopusha/dostup/" }, "Моя Копуша")); }
}
function login() { form.hidden = true; door.hidden = false; const f = el("div", {}), a = el("h2", {}, "Сначала аккаунт"), p = el("p", { class: "mute" }, "По нему приложение откроется на телефоне, на компьютере и у второго человека. Пароль придумывать не нужно."); door.replaceChildren(a, p, f, el("button", { class: "link", type: "button", onclick: () => { form.hidden = false; door.hidden = true; } }, "Назад"));
signin(f, { to: location.pathname, head: (t, s) => { a.textContent = t; p.textContent = s; }, before: () => mem.set("buy", JSON.stringify({ buy: one.buy, plus: plus.checked })), done: () => { guest = false; form.hidden = false; door.hidden = true; pay(); } }); }
go.addEventListener("click", pay);
if (p.has("voshel")) {
history.replaceState(null, "", location.pathname + location.hash); keep("in", "1"); let was = null; try { was = JSON.parse(mem.get("buy")); } catch {  } mem.set("buy"); const b = was && [...document.querySelectorAll("[data-buy]")].find(x => x.dataset.buy === was.buy); if (b) { open(b, { plus: was.plus, agree: true }); say("Вход выполнен. Можно оплачивать.", true); }
}
