const XL = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", NAME = "Копуша.xlsx", TYPES = [{ description: "Таблица Excel", accept: { [XL]: [".xlsx"] } }];
export default ({ h, open, close, toast, file, kv, D, sync, take, today, think, rub, sheet, me, ask_me, lock }) => {
const near = "showSaveFilePicker" in window && !matchMedia("(pointer: coarse)").matches, touch = matchMedia("(pointer: coarse)").matches, mute = (...x) => h("p", { class: "mute" }, ...x), btn = (t, f, c = "") => h("button", { class: `btn wide ${c}`, onclick: f }, t), wait = t => open("Excel", h("div", { class: "busy" }, think(t)));
const mark = tab => { const m = D.map.get(tab); if (!m || m.x) D.take([{ id: tab, k: "tab", u: D.stamp() }]); };
async function allowed() { if (me()?.can?.excel) return true; wait("Смотрю покупку"); const m = await ask_me(); if (m?.can?.excel) return true; only(m); return false; }
async function blank(E) {
const old = await kv.get("blank"); if (old && Date.now() - old.at < 6048e5) return old.bytes;
try { const r = await fetch("/api/tablica"); if (!r.ok) throw 0; const bytes = new Uint8Array(await r.arrayBuffer()); await kv.set("blank", { at: Date.now(), bytes }); return bytes; } catch { if (old) return old.bytes; throw new E.NotOurs("Первый раз нужен интернет: приложение возьмёт чистую таблицу. Потом будет работать и без него."); }
}
async function build() { const E = await import("./excel.js"), X = await E.read(await blank(E), today()); X.tab = (await kv.get("mytab")) || ""; const out = await E.write(X, D.map); await kv.set("mytab", X.tab); mark(out.tab); return out; }
async function give(name, bytes) {
const f = new File([bytes], name, { type: XL }); if (touch && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === "AbortError") return false; } } file(name, bytes, XL); return true;
}
const fail = e => { open("Не получилось", h("p", {}, e?.constructor?.name === "NotOurs" ? e.message : e?.name === "NotFoundError" ? "Файл переехал или удалён. Выбери его заново." : "Файл не прочитался. Открой его в Excel, сохрани и попробуй снова."), mute("Записи на месте, файл не изменился."), btn("Попробовать снова", screen, "main")); if (e?.constructor?.name !== "NotOurs") console.warn("обмен:", e); };
const choose = (t, s, list) => new Promise(ok => { open(t, mute(s), list.map(([k, b]) => btn(b, () => ok(k)))); sheet.addEventListener("close", () => ok(null), { once: true }); });
const over = o => o.over.length && h("p", { class: "amber" }, `Не поместилось в таблицу: ${o.over.join(", ")}. Здесь всё на месте.`), came = n => [[n.add, "новых"], [n.edit, "исправлено"], [n.del, "удалено"]].filter(x => x[0]).map(([a, b]) => `${b} ${a}`).join(", ");
async function screen() {
if (!(await allowed())) return; const last = near ? await kv.get("file") : null, before = await kv.get("before"), box = h("div", { class: "busy" }, think("Готовлю таблицу"));
const take_ = h("section", { class: "part2" }, h("h3", {}, last ? "Другая таблица" : "Менял таблицу в Excel?"), mute(last ? "Если вторая таблица ведётся отдельно, покажи и её." : "Покажи её, и всё новое придёт сюда."), btn("Забрать правки из Excel", pick));
if (last) return open("Excel", mute(`Таблица «${last.name}» уже знакома. Закрой её в Excel и нажми кнопку: записи сойдутся в обе стороны.`), btn("Обменяться записями", () => swap(last), "main"), take_, before && h("button", { class: "link", onclick: () => give(before.name.replace(/(\.xlsx)?$/i, ", до обмена.xlsx"), before.bytes) }, "Скачать таблицу, какой она была до обмена"));
open("Excel", mute("Получишь таблицу, в которой уже есть все твои записи, платежи и цели."), box, take_);
try { const out = await build(); if (!box.isConnected) return; box.replaceWith(over(out) || "", btn(near ? "Сохранить таблицу" : "Открыть в Excel", near ? () => put(out) : async () => { if (await give(NAME, out.bytes)) { close(); toast("Таблица готова"); } }, "main")); } catch (e) { if (box.isConnected) { box.className = ""; box.replaceChildren(h("p", { class: "red" }, e?.constructor?.name === "NotOurs" ? e.message : "Не получилось собрать таблицу. Закрой это окно и попробуй ещё раз.")); if (e?.constructor?.name !== "NotOurs") console.warn("таблица:", e); } }
}
async function put(out) {
let to; try { to = await showSaveFilePicker({ suggestedName: NAME, types: TYPES }); } catch { return; }
try { const w = await to.createWritable(); await w.write(out.bytes); await w.close(); await kv.set("file", to); await kv.set("fileAt", (await to.getFile()).lastModified); open("Таблица готова", h("p", {}, `Открой «${to.name}» в Excel.`), mute("Есть новые записи там или здесь? Нажми «Обменяться записями», и всё сойдётся."), btn("Понятно", close, "main")); } catch (e) { fail(e); }
}
async function pick() { if (!(await allowed())) return; if (near) { let f; try { [f] = await showOpenFilePicker({ types: TYPES }); } catch { return; } return swap(f); } const f = await take(".xlsx," + XL); if (f) pull(f); }
async function wallets(E, X, back) { const both = E.clash(X, D.map); if (!both) return "app"; const s = await choose("Сколько денег было на старте?", "В таблице и здесь разные суммы. Если это разные кошельки, их можно сложить.", [["app", `Как здесь: ${rub(both.app)}`], ["file", `Как в таблице: ${rub(both.file)}`], ["sum", `Сложить: ${rub(both.app + both.file)}`]]); if (s) wait(back); return s; }
const undoer = (I, old, extra = []) => () => { const u = D.stamp(), gone = (id, k) => ({ id, k, u, x: 1, undo: 1 }); D.take([...I.list.map(r => old.has(r.id) ? { ...old.get(r.id), u } : gone(r.id, r.k)), ...extra.filter(id => !old.has(id)).map(id => gone(id, "tab"))]); };
async function pull(f) {
if (!(await allowed())) return;
try {
wait("Читаю таблицу"); const E = await import("./excel.js"), X = await E.read(new Uint8Array(await f.arrayBuffer()), today()), start = await wallets(E, X, "Забираю правки"); if (!start) return;
await D.snapshot(`${today()} до обмена`); const old = new Map(D.map), I = E.incoming(X, D.map, { time: f.lastModified || Date.now(), start, stamp: () => D.stamp() }), tab = X.tab && "tab:" + X.tab; D.take(I.list); if (tab) mark(tab); const got = came(I.n), undo = undoer(I, old, tab ? [tab] : []);
open(got ? "Правки пришли" : "Всё уже здесь", h("p", {}, got ? `Из таблицы: ${got}.` : "В таблице нет ничего нового."), btn("Готово", close, "main"), got && btn("Отменить", () => { undo(); close(); toast("Вернул как было"); }));
} catch (e) { fail(e); }
}
async function swap(handle) {
if (!(await allowed())) return;
try {
if ((await handle.requestPermission?.({ mode: "readwrite" })) === "denied") return toast("Браузер не разрешил менять файл");
const f = await handle.getFile(), raw = new Uint8Array(await f.arrayBuffer()); wait("Сверяю записи"); const E = await import("./excel.js"), X = await E.read(raw, today()), start = await wallets(E, X, "Сверяю записи"); if (!start) return;
await D.snapshot(`${today()} до обмена`); const old = new Map(D.map), I = E.incoming(X, D.map, { time: f.lastModified || Date.now(), start, stamp: () => D.stamp() }); D.take(I.list); const out = await E.write(X, D.map); mark(out.tab); await kv.set("before", { name: f.name, bytes: raw });
let done = 0; try { if ((await handle.getFile()).lastModified !== f.lastModified) throw new E.NotOurs("Таблица изменилась, пока шёл обмен. Закрой её и повтори"); const w = await handle.createWritable(); await w.write(out.bytes); await w.close(); await kv.set("file", handle); done = (await handle.getFile()).lastModified; await kv.set("fileAt", done); } catch (e) { if (e instanceof E.NotOurs) throw e; }
const back = undoer(I, old, [out.tab]), got = came(I.n), undo = async () => { back(); let ok = !done; if (done) try { if ((await handle.getFile()).lastModified === done) { const w = await handle.createWritable(); await w.write(raw); await w.close(); ok = true; } } catch {  } close(); toast(ok ? "Вернул как было, таблица тоже прежняя" : "Здесь вернул как было, в таблице новое осталось"); };
open(done ? "Готово, всё сошлось" : "Осталось сохранить", h("p", {}, got ? `Из таблицы пришло: ${got}.` : "В таблице не было ничего нового."), over(out), mute(done ? `Записи отсюда уже в «${f.name}».` : "Файл занят. Закрой его в Excel и нажми ещё раз или сохрани обновлённую таблицу рядом."), done ? btn("Готово", close, "main") : [btn("Попробовать ещё раз", () => swap(handle), "main"), btn("Сохранить рядом", async () => { if (await give(f.name, out.bytes)) { close(); toast("Таблица сохранена"); } })], got && btn("Отменить то, что пришло", undo));
} catch (e) { fail(e); }
}
async function quiet() {
try { const l = near && me()?.can?.excel && (await kv.get("file")); if (!l || (await l.queryPermission?.({ mode: "readwrite" })) !== "granted") return; const f = await l.getFile(); if (f.lastModified === (await kv.get("fileAt"))) return; const E = await import("./excel.js"), X = await E.read(new Uint8Array(await f.arrayBuffer()), today()); if (E.clash(X, D.map)) return;
const I = E.incoming(X, D.map, { time: f.lastModified, stamp: () => D.stamp() }); if (I.list.length) await D.snapshot(`${today()} до обмена`); D.take(I.list); await kv.set("fileAt", f.lastModified); const got = came(I.n); if (got) toast(`Из таблицы пришло: ${got}`); } catch (e) { console.warn("тихий обмен:", e?.message); }
}
function only(m) {
open("Excel", h("div", { class: "nope" }, lock(), h("b", {}, m ? "Таблица закрыта" : "Нужен интернет")), h("p", {}, m ? "Тебе её пока не открыли. С ней все записи сами попадут в готовый файл: графики, календарь, весь год на одном листе." : "Проверю, есть ли таблица в покупке, как только появится связь."),
m?.more ? h("a", { class: "btn main wide", href: m.more.link }, `Добавить за ${rub(m.more.price)}`) : m ? mute("Если она нужна, напиши в поддержку: «Настройки», «Написать в поддержку».") : btn("Проверить ещё раз", screen, "main"), m && mute("Записи всегда твои: в «Настройках» есть «Сохранить копию»."));
}
return { screen, pick, pull, quiet };
};
