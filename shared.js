export const $ = s => document.querySelector(s);
export async function call(path, body) {
let r; try { r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }); } catch { throw new Error("Нет связи. Проверь интернет и попробуй ещё раз."); }
if (!r.ok) { const e = await r.json().catch(() => ({})); throw Object.assign(new Error(e.error || "Что-то пошло не так"), { code: r.status, ...e }); } return r;
}
export function keep(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } }
export function el(tag, p = {}, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v === true ? "" : v); e.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== "")); return e; }
export const rub = n => `${String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0")}\u00a0₽`;
export async function load(claim, key, name, b, fail) {
const t = b.textContent; b.disabled = true; b.textContent = "Готовлю файл…";
try { const r = await call("/api/file", { claim, key }), a = el("a", { href: URL.createObjectURL(await r.blob()), download: name }); document.body.append(a); a.click(); a.remove(); b.textContent = "Скачать ещё раз"; } catch (e) { b.textContent = t; fail(e.message); } b.disabled = false;
}
