export default ({ h, open, close, form, toast, kv, sync, ui, draw, think, chip, rub, newKey, tidyKey, ask_me, lock, mug, api, keyTick, ready }) => {
const mute = (...x) => h("p", { class: "mute" }, ...x), btn = (t, f, c = "") => h("button", { class: `btn wide ${c}`, onclick: f }, t), touch = matchMedia("(pointer: coarse)").matches;
const on = async code => { await sync.use(code); await kv.set("room", code); await kv.set("usedkey", tidyKey(code)); sync.run(); };
const copy = async (t, say) => { try { await navigator.clipboard.writeText(t); toast(say); } catch { toast("Не скопировалось, выдели вручную"); } };
const ago = t => { const d = Math.floor((Date.now() / 1000 - t) / 86400); return d < 1 ? "сегодня" : d === 1 ? "вчера" : `${d} дн. назад`; };
const state = () => !sync.code ? chip("draft", "Записи только здесь") : /общие/.test(ui.sync) ? chip("done", "Записи общие") : /связи|ключ|код/.test(ui.sync) ? chip("wait", ui.sync) : chip("half", ui.sync || "Обмениваюсь записями");
async function invite(pair, b) {
b.disabled = true; const t = b.textContent; b.textContent = "Готовлю ссылку…";
try {
const r = await api("/api/priglasit", { pair }); await kv.set("invited", Date.now()); keyTick("hurry"); if (!sync.code) await on(newKey()); const url = `${location.origin}/kopusha/dostup/#${tidyKey(r.code)}.${tidyKey(sync.code)}`, send = async () => { if (touch && navigator.share) { try { await navigator.share({ title: "Копуша", text: pair ? "Давай вести бюджет вместе. Открой ссылку, код уже внутри:" : "Копуша на моём втором устройстве:", url }); return; } catch (e) { if (e.name === "AbortError") return; } } copy(url, "Ссылка скопирована"); };
open(pair ? "Приглашение готово" : "Второе устройство", mute(pair ? "Отправь ссылку лично мужу, жене или тому, с кем ведёшь деньги. Код уже внутри." : "Открой эту ссылку на втором телефоне или компьютере. Код уже внутри."), h("p", { class: "key big" }, r.code), btn(touch && navigator.share ? "Отправить ссылку" : "Скопировать ссылку", send, "main"), pair ? mute("По ссылке человек впишет имя, и дальше его траты подпишутся сами.") : "", mute("В ссылке ключ от ваших записей. Не выкладывай её в общие чаты."), btn("Назад", screen));
} catch (e) { b.disabled = false; b.textContent = t; toast(e.message); }
}
async function mine() {
open("Моя покупка", h("div", { class: "busy" }, think("Смотрю покупку"))); const m = await ask_me(); if (!m) return open("Моя покупка", mute("Нужен интернет, чтобы показать покупку."), btn("Попробовать снова", mine, "main"));
open("Моя покупка", h("div", { class: "part" }, m.list.map(x => h("div", { class: "row own" + (x.open ? "" : " off") }, x.open ? mug("done") : lock(), h("span", { class: "grow" }, h("b", { class: "t" }, x.name), h("span", { class: "mute" }, x.open ? x.note : "Не куплено. " + x.note))))),
m.more && h("a", { class: "btn main wide", href: m.more.link }, `Добавить ${m.more.product === "excel" ? "таблицу" : "приложение"} за ${rub(m.more.price)}`), m.link ? [h("a", { class: "btn wide", href: m.link }, "Страница заказа"), mute(`Заказ ${m.order}. Назови этот номер, если пишешь в поддержку.`)] : mute("Покупку оформил второй человек. Добавить что-то новое может он."));
}
async function screen() {
const box = h("div", { class: "busy" }, think("Смотрю устройства")), key = () => open("Ключ общих записей", mute("Нужен, только если на втором устройстве записи не подтянулись сами. Не отправляй его посторонним: с ним видно все записи."), h("p", { class: "key" }, sync.code), btn("Скопировать ключ", () => copy(sync.code, "Ключ скопирован"), "main"), btn("Не делиться записями с этого устройства", async () => { await sync.use(null); await kv.del("room"); await kv.set("alone", 1); await kv.del("invited"); ui.sync = ""; close(); draw(); toast("Обмен выключен, записи остались"); }, "warn"));
open("Вдвоём", h("p", {}, state()), box, h("div", { class: "links" }, sync.code ? h("button", { class: "link", onclick: key }, "Ключ и выключение") : h("button", { class: "link", onclick: enterKey }, "У меня есть ключ")));
try { const x = await api("/api/ustroystva"); if (box.isConnected) { box.className = ""; box.replaceChildren(...list(x)); } } catch (e) { if (box.isConnected) box.replaceChildren(h("p", { class: "mute" }, e.message)); }
}
function person(man, list, guest) {
const name = man?.name || "Второй человек", off = async e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Точно?"; return; } b.disabled = true; try { await api("/api/ubrat", { pair: true }); await ask_me(); toast(`${name}: общий бюджет закрыт`); screen(); } catch (z) { toast(z.message); b.disabled = false; } };
return h("div", { class: "row" }, h("span", { class: "ico i-v", "aria-hidden": "true" }, name[0].toUpperCase()), h("span", { class: "grow" }, h("b", { class: "t" }, name), h("span", { class: "mute" }, guest ? "покупка с этого аккаунта" : list.length ? list.map(d => `${d.name || "Устройство"}, ${ago(d.seen)}`).join("; ") : "сейчас без устройств")), guest ? "" : h("button", { class: "btn", onclick: off }, "Убрать"));
}
function list(x) {
const row = d => h("div", { class: "row" }, h("span", { class: "grow" }, h("b", { class: "t" }, d.name || "Устройство"), h("span", { class: "mute" }, d.id === x.me ? "это устройство" : `заходили ${ago(d.seen)}`)), d.id === x.me ? "" : h("button", { class: "btn", onclick: async e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Точно?"; return; } b.disabled = true; try { await api("/api/ubrat", { id: d.id }); screen(); } catch (z) { toast(z.message); b.disabled = false; } } }, "Отключить"));
const mine = x.list.filter(d => d.who === x.who), other = x.list.filter(d => d.who !== x.who), man = x.people?.find(p => p.who !== x.who), call = h("button", { class: "btn main wide", onclick: () => invite(true, call) }, "Позвать второго человека"), second = h("button", { class: "btn wide", onclick: () => invite(false, second) }, "Добавить моё устройство"), left = x.most - x.used;
const room = h("div", { class: "row" }, h("span", { class: "grow" }, h("b", { class: "t" }, `Занято ${x.used} из ${x.most} мест`), h("span", { class: "mute" }, "Место занимает каждый телефон, планшет и компьютер. Места общие для вас двоих")), ""), buy = left > 0 ? "" : x.link ? h("a", { class: "btn wide", href: x.link }, `Добавить место за ${rub(x.place)}`) : mute(x.who ? "Свободных мест нет. Добавить может тот, кто купил." : "Свободных мест нет. Отключи лишнее устройство.");
const join = false ? h("button", { class: "btn main wide", onclick: () => { close(); ui.wait = true; keyTick("beg"); toast("Попросил. Открой Копушу на другом устройстве и согласись"); } }, "Сделать записи общими") : "";
return [join, h("h3", {}, "Мои устройства"), room, ...mine.map(row), left > 0 ? second : buy, h("section", { class: "part2" }, h("h3", {}, man ? "Вместе с тобой" : "Второй человек"), man || other.length ? person(man, other, x.who) : [mute("Мужу, жене или маме нужна только ссылка. Записи станут общими, и каждая подпишется именем."), left > 0 ? call : mute("Сначала нужно свободное место.")])].filter(Boolean);
}
function enterKey() { form("Ключ общих записей", [["k", "Ключ с другого устройства", "text", ""]], o => { if (tidyKey(o.k).length !== 32) return "В ключе 32 знака, проверь"; on(tidyKey(o.k).match(/.{4}/g).join("-")); }); }
return { screen, mine, enterKey, on };
};
