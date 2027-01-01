import { decode, gray } from "./qr.js"; import { parseQr, shopOf, goodsCat, goodKey, calm, split, fromJson } from "./goods.js"; import * as C from "./core.js";
export default ({ owner, h, open, close, toast, D, ui, today, think, take, sheet, api, nice }) => {
const btn = (t, f, c = "") => h("button", { type: "button", class: `btn wide ${c}`, onclick: f }, t), mute = (...x) => h("p", { class: "mute" }, ...x), touch = matchMedia("(pointer: coarse)").matches;
const rk = x => (Math.abs(x % 1) < .005 ? C.rub(x) : `${C.rub(Math.trunc(x)).slice(0, -2)},${String(Math.round(Math.abs(x) * 100) % 100).padStart(2, "0")}\u00a0₽`), cats = () => [...C.EXP, ...D.S.cats], full = c => c.items?.length > 0;
const pick = (v, on, label) => h("select", { class: "over", "aria-label": label, onchange: e => on(e.target.value) }, cats().map(c => h("option", { value: c, selected: c === v }, c)));
let stream = null, turn = 0; const off = () => { turn++; stream?.getTracks().forEach(t => t.stop()); stream = null; }; sheet.addEventListener("close", off);
const pen = document.createElement("canvas"), ink = pen.getContext("2d", { willReadFrequently: true });
const frame = (src, x, y, w, h, W, H) => { pen.width = W; pen.height = H; ink.drawImage(src, x, y, w, h, 0, 0, W, H); return decode(gray(ink.getImageData(0, 0, W, H).data), W, H); };
async function scan() {
off(); const me = turn, film = h("video", { playsinline: "", muted: true, autoplay: true }), box = h("div", { class: "cam" }, film, h("i")), say = h("p", { class: "guess", role: "status" }, "Включаю камеру");
open("Сканер чека", box, say, h("div", { class: "two" }, btn(touch ? "Сделать фото" : "Выбрать фото", photo), btn("Файл с чеками", files)), h("p", { class: "mute tiny" }, "Чтобы показать товары, код чека уходит в сервис проверки чеков. Остальные записи остаются у тебя."));
const blind = t => { off(); box.remove(); say.textContent = t; };
try { const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } } }); if (me !== turn) return s.getTracks().forEach(t => t.stop()); stream = s; } catch (e) { if (me === turn) blind(e?.name === "NotAllowedError" ? "Камера закрыта. Разреши её в настройках или сделай фото чека." : "Камеры здесь нет. Выбери фото чека."); return; }
film.srcObject = stream; film.play().catch(() => {}); const t0 = performance.now(); let native = null, seen = 0; try { if ("BarcodeDetector" in window) native = new BarcodeDetector({ formats: ["qr_code"] }); } catch {  }
while (me === turn) {
await new Promise(r => setTimeout(r, 110)); const w = film.videoWidth, H = film.videoHeight; if (me !== turn) return; if (!w) { if (performance.now() - t0 > 6000) return blind("Камера молчит. Сделай фото чека."); continue; }
if (!seen++) say.textContent = "Наведи на квадратный код внизу чека"; let t = null; try { t = (await native?.detect(film))?.[0]?.rawValue || null; } catch { native = null; } if (me !== turn) return;
if (!t) { const s = Math.min(w, H), k = seen % 2 ? .62 : 1, a = Math.min(640, Math.round(s * k)); t = frame(film, (w - s * k) / 2, (H - s * k) / 2, s * k, s * k, a, a); }
if (!t) continue; const q = parseQr(t); if (q) { navigator.vibrate?.(30); return got(q); } say.textContent = notIt(t);
}
}
const notIt = t => (/nspk|sbp|pay/i.test(t) ? "Это код для оплаты. Нужен другой, он внизу чека" : "Этот код не с чека. Нужен квадратный внизу чека");
async function photo() { const f = await take("image/*"); if (f) see(f); }
async function see(f) {
off(); open("Сканер чека", h("div", { class: "busy" }, think("Ищу код на фото"))); await new Promise(r => setTimeout(r, 60)); let t = null;
try { const p = await createImageBitmap(f, { imageOrientation: "from-image" }), big = Math.max(p.width, p.height); for (const side of [1100, 1900, 3000]) { const k = Math.min(1, side / big); t = frame(p, 0, 0, p.width, p.height, Math.round(p.width * k), Math.round(p.height * k)); if (t || k === 1) break; } p.close(); } catch {  }
const q = t && parseQr(t); if (q) return got(q); open("Не вижу кода", mute(t ? notIt(t) + "." : "Сними ближе, чтобы квадратный код был целиком и без бликов."), btn("Попробовать ещё", scan, "main"), btn("Выбрать другое фото", photo));
}
const same = c => D.S.rec.find(r => !r.chek && r.d === c.d && Math.abs(C.readEntry(r, D.S.words).sum - c.sum) < 1);
const sort = goods => (shop, cat) => goods.map(([n, s]) => [calm(n), s, goodsCat(n, cat, D.S.goods, D.S.words)]);
const fill = (c, r) => { const s = shopOf(r.shop, r.seller); return { ...c, shop: s.name || c.shop, items: sort(r.goods)(s.name, s.cat), wait: null }; };
function keep(c, drop = []) {
const back = c.n === 2, name = (c.shop || "Чек").replace(/[\d+,;:]+/g, " ").replace(/\s+/g, " ").trim() || "Чек", list = back ? [["Другой доход", c.sum]] : full(c) ? split(c.items, c.sum) : [[c.cat || C.EXP[0], c.sum]];
const put = list.map(([cat, s]) => ({ k: "rec", id: `${c.id}#${cat.slice(0, 30)}`, d: c.d, text: `${back ? (c.shop ? `Возврат ${name}` : "Возврат") : name}: ${String(s).replace(".", ",")}`, cat, chek: c.id, who: c.who || undefined })), ids = new Set(put.map(r => r.id));
const { x, u, o, ...rest } = c; D.batch([{ ...rest, k: "chek" }, ...put], [...D.S.rec.filter(r => r.chek === c.id && !ids.has(r.id)).map(r => r.id), ...drop]);
}
function remove(c) { const old = [D.map.get(c.id), ...D.S.rec.filter(r => r.chek === c.id)]; D.batch([], old.map(r => r.id)); close(); toast("Чек удалён", "Вернуть", () => D.batch(old)); }
async function ask(c) { try { const r = await api("/api/chek", { qr: c.qr }); return r.goods ? fill(c, r) : { ...c, why: r.off ? "off" : "wait" }; } catch (e) { return { ...c, why: /интернет/.test(e.message) ? "net" : "wait" }; } }
async function got(q) {
off(); if (D.S.cheks.has(q.id)) { basket(q.id); return toast("Этот чек уже записан"); } if (q.n > 2) return open("Такой чек не записываю", mute("Это не покупка и не возврат."), btn("Сканировать другой", scan, "main"));
const me = turn, c = { ...q, shop: "", items: [], cat: C.EXP[0], who: owner() || null }; show(c, "look"); const r = await ask(c); if (me === turn && sheet.open) show({ ...r, who: c.who }, full(r) ? "" : "none");
}
const WHY = { off: "Товары этого чека пока не вижу. Запишу общей суммой, а разложить можно ниже.", wait: "Магазин ещё не передал чек в налоговую. Запишу сумму сейчас, а товары добавлю сам, когда появятся.", net: "Нет интернета. Запишу сумму сейчас, а товары добавлю сам, когда он появится." };
function show(c, state = "", saved = false, y = 0) {
const { why, ...clean } = c, twin = !saved && same(c), swap = twin && h("input", { type: "checkbox", checked: true }), redo = x => { if (saved) keep(x); show(x, state, saved, sheet.scrollTop); };
const write = () => { keep({ ...clean, wait: full(c) || why === "off" || c.n === 2 ? null : 1, at: Date.now(), tries: 0 }, swap && swap.checked ? [twin.id] : []); close(); ui.fresh = 1; toast(`${c.shop || "Чек"}: ${rk(c.sum)}`, "Отменить", () => { const ids = D.S.rec.filter(r => r.chek === c.id).map(r => r.id); D.batch(swap && swap.checked ? [twin] : [], [c.id, ...ids]); }); };
const body = c.n === 2 ? mute("Это возврат: деньги вернутся в остаток.") : state === "look" ? h("div", { class: "busy" }, think("Смотрю, что внутри")) : full(c) ? inside(c, redo) : byHand(c, why, redo, saved);
open(c.shop || (c.n === 2 ? "Возврат" : "Покупка"), h("p", { class: "mute" }, `${nice(c.d)}, ${c.time}`), h("p", { class: "bill num" }, rk(c.sum)), twin && h("label", { class: "swap" }, swap, h("span", {}, `Вместо записи «${twin.text}»`)), saved ? "" : btn(`Записать ${rk(c.sum)}`, write, "main"), body, saved && !full(c) && c.n !== 2 ? btn("Поискать товары ещё раз", async () => { show(c, "look", true); const r = await ask(c); if (!sheet.open) return; if (full(r)) keep(r); show(r, full(r) ? "" : "none", true); }) : "", saved && btn("Удалить чек", () => remove(c), "warn"));
sheet.scrollTop = y;
}
function inside(c, redo) {
const sums = split(c.items, c.sum), of = cat => c.items.map((x, i) => [...x, i]).filter(x => x[2] === cat), gap = Math.round((c.sum - c.items.reduce((s, x) => s + x[1], 0)) * 100) / 100;
const move = i => cat => { const key = goodKey(c.items[i][0]), name = c.items[i][0]; if (key) D.put({ id: "good:" + key.slice(0, 60), k: "good", w: key, cat }); redo({ ...c, items: c.items.map((x, j) => (j === i || key && goodKey(x[0]) === key ? [x[0], x[1], cat] : x)) }); toast(`Запомнил: ${name.split(" ")[0].toLowerCase()} это «${cat}»`); };
return h("div", { class: "goods" }, sums.map(([cat, s]) => h("section", {}, h("div", { class: "day" }, h("b", {}, cat), h("b", { class: "num" }, rk(s))), of(cat).map(([n, p, , i]) => h("label", { class: "row good" }, h("span", { class: "grow" }, n), h("span", { class: "num" }, rk(p)), pick(cat, move(i), `${n}: категория`))))), Math.abs(gap) > .5 ? h("p", { class: "mute" }, gap < 0 ? `Скидка ${rk(-gap)}` : `Без названия ${rk(gap)}`) : "", h("p", { class: "mute tiny" }, "Не та категория? Нажми на товар и выбери другую, дальше я запомню."));
}
function byHand(c, why, redo, saved) {
const left = h("p", { class: "guess" }), shop = h("input", { type: "text", placeholder: "Пятёрочка", maxlength: "40", autocomplete: "off", value: c.shop, onchange: () => { const s = shopOf(shop.value); redo({ ...c, shop: s.name, cat: s.cat || c.cat }); } }), cat = h("select", { onchange: () => redo({ ...c, cat: cat.value }) }, cats().map(x => h("option", { value: x, selected: x === c.cat }, x)));
const parts = () => C.parts(inp.value, today(), today(), D.S.words).map(x => C.readEntry(x, D.S.words)).filter(e => e.sum > 0), look = () => { const s = parts().reduce((a, e) => a + e.sum, 0), r = Math.round((c.sum - s) * 100) / 100; left.textContent = r < 0 ? "Вышло больше, чем в чеке" : s ? `Остальное, ${rk(r)}, пойдёт в «${c.cat}»` : ""; return r; };
const inp = h("input", { type: "text", placeholder: "химия 254, корм 300", maxlength: "200", autocomplete: "off", enterkeyhint: "done", oninput: look }), go = () => { const p = parts(), r = look(); if (!p.length || r < 0) return inp.focus(); redo({ ...c, wait: null, items: [...p.map(e => [calm(e.text.replace(/\s*[\d.,\s]+(р|руб\S*|₽)?\s*$/i, "")), e.sum, e.type === "Расход" ? e.cat : c.cat]), ...(r > .004 ? [["Остальное", r, c.cat]] : [])] }); };
return h("div", {}, why ? mute(WHY[why]) : saved && c.wait ? mute("Товаров пока нет. Проверяю сам время от времени.") : "", h("label", {}, "Где купил", shop), h("label", {}, "Категория", cat), h("label", {}, "Что из этого было другим", h("span", { class: "quick" }, inp, h("button", { type: "button", class: "btn", onclick: go }, "Разложить"))), left);
}
const basket = id => { const c = D.S.cheks.get(id); if (c) show(c, full(c) ? "" : "none", true); };
async function files() { const f = await take(".json,application/json"); if (f) load(f); }
async function load(f) {
off(); let list = []; try { list = fromJson(JSON.parse(await f.text())); } catch {  } const met = new Set(); list = list.filter(c => c.n < 3 && !met.has(c.id) && met.add(c.id));
if (!list.length) return open("Чеков в файле нет", mute("Подойдёт файл из приложения налоговой «Проверка чеков»: открой там «Мои чеки», выбери нужные, нажми «Поделиться» и формат json."), btn("Выбрать другой файл", files, "main"));
const fresh = list.filter(c => !D.S.cheks.has(c.id)).map(({ goods, seller, shop, ...q }) => fill({ ...q, shop: "", items: [], cat: C.EXP[0], who: owner() || null, qr: `t=${q.d.replace(/-/g, "")}T${q.time.replace(":", "")}&s=${q.sum}&fn=${q.id.slice(1).replace("-", "&i=").replace("-", "&fp=")}&n=${q.n}` }, { goods, seller, shop }));
if (!fresh.length) return open("Всё уже записано", mute(`Чеков в файле: ${list.length}. Новых нет.`), btn("Готово", close, "main")); if (fresh.length === 1) return show(fresh[0]);
const sum = fresh.reduce((s, c) => s + c.sum, 0), old = fresh.filter(same).length;
open(`Новых чеков: ${fresh.length}`, h("p", { class: "bill num" }, rk(sum)), btn("Записать все", () => { const ids = fresh.map(c => c.id); for (const c of fresh) { const t = same(c); keep(c, t ? [t.id] : []); } close(); toast(`Записано чеков: ${ids.length}`); }, "main"), old ? mute(`Похожих записей: ${old}. Заменю их чеками, чтобы не посчитать дважды.`) : "", fresh.slice(0, 40).map(c => h("div", { class: "row" }, h("span", { class: "grow" }, h("b", { class: "t" }, c.shop || "Чек"), h("span", { class: "mute" }, `${nice(c.d)}, товаров: ${c.items.length}`)), h("b", { class: "num" }, rk(c.sum)))));
}
let busy = false; async function again() {
if (busy) return; busy = true; try { for (const c of [...D.S.cheks.values()]) { if (!c.wait || full(c) || Date.now() - (c.at || 0) < 18e5) continue; if ((c.tries || 0) >= 12 || C.num(today()) - C.num(c.d) > 6) { D.put({ ...c, wait: null }); continue; } const r = await ask(c); if (r.why === "net") return; const now = D.S.cheks.get(c.id); if (!now?.wait || full(now)) continue; if (full(r)) { keep({ ...r, at: Date.now() }); toast(`${r.shop || "Чек"}: разложил по категориям`, "Показать", () => basket(c.id)); } else D.put({ ...now, tries: (c.tries || 0) + 1, at: Date.now(), wait: r.why === "off" ? null : 1 }); } } finally { busy = false; }
}
return { scan, see, load, basket, again, got: t => { const q = parseQr(t); q ? got(q) : scan(); } };
};
