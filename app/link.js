const EC = { name: "ECDH", namedCurve: "P-256" }, S = crypto.subtle, TE = new TextEncoder(), TD = new TextDecoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), un = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const shared = async (priv, pub) => S.deriveKey({ name: "ECDH", public: await S.importKey("raw", pub, EC, false, []) }, priv, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
export const pairOf = () => S.generateKey(EC, false, ["deriveKey"]);
export const pubOf = async k => b64(await S.exportKey("raw", k.publicKey));
export async function wrap(pub, code) { const k = await pairOf(), iv = crypto.getRandomValues(new Uint8Array(12)), c = await S.encrypt({ name: "AES-GCM", iv }, await shared(k.privateKey, un(pub)), TE.encode(code)); return b64(new Uint8Array([...new Uint8Array(await S.exportKey("raw", k.publicKey)), ...iv, ...new Uint8Array(c)])); }
export async function unwrap(k, x) { const b = un(x); return TD.decode(await S.decrypt({ name: "AES-GCM", iv: b.slice(65, 77) }, await shared(k.privateKey, b.slice(0, 65)), b.slice(77))); }
export default ({ h, open, close, toast, kv, sync, api, me, ready, draw, ui, sheet, newKey }) => {
let busy = false, fast = 0, sent = 0, timer; const mute = t => h("p", { class: "mute" }, t), join = async code => { await sync.use(code); await kv.set("room", code); await kv.set("usedkey", code.replace(/-/g, "")); sync.run(); };
async function beg(force) { if (sync.code || (!force && (ready() || !me()?.mates || (await kv.get("alone"))))) return; let k = await kv.get("ask"); if (!k) { k = await pairOf(); await kv.set("ask", k); } if (Date.now() - sent > 24e4) { await api("/api/klyuch", { pub: await pubOf(k) }); sent = Date.now(); } if (!ui.wait) { ui.wait = true; draw(); } if (Date.now() > fast) hurry(); }
async function answer(a, yes) { if (yes && !sync.code) await join(newKey()); await api("/api/klyuch", { to: a.id, wrap: yes ? await wrap(a.pub, sync.code) : "-" }); if (yes) { await kv.del("invited"); toast(`${a.name || "Устройство"}: записи теперь общие`); } }
async function tick() {
if (busy || document.visibilityState !== "visible") return; busy = true;
try {
const r = await api("/api/klyuch");
if (r.wrap && !sync.code) { const k = await kv.get("ask"); ui.wait = false; if (r.wrap !== "-" && k) { await join(await unwrap(k, r.wrap)); toast("Записи стали общими"); } else { await kv.set("alone", 1); toast("На другом устройстве отказались"); } await kv.del("ask"); draw(); return; }
if (!ready() && !sync.code) return beg(); const mine = Date.now() - ((await kv.get("invited")) || 0) < 3456e5;
for (const a of r.asks) { if (mine) { await answer(a, true); continue; } if (sheet.open) break; open("Новое устройство", h("p", {}, h("b", {}, [me()?.people?.find(x => x.who === a.who)?.name, a.name || "новое устройство"].filter(Boolean).join(", ")), " просит вести с тобой общие записи."), mute("Соглашайся, только если это ты сам или твой близкий человек. Записи с обоих устройств сложатся в один список."), h("button", { class: "btn main wide", onclick: async () => { close(); try { await answer(a, true); } catch (e) { toast(e.message); } } }, "Сделать общими"), h("button", { class: "btn wide", onclick: async () => { close(); try { await answer(a, false); } catch {  } } }, "Отказать")); break; }
} catch (e) { console.warn("ключ:", e?.message); } finally { busy = false; }
}
function hurry() { fast = Date.now() + 3e5; clearInterval(timer); timer = setInterval(() => { if (Date.now() > fast) return clearInterval(timer); tick(); }, 4000); }
async function alone() { ui.wait = false; await kv.set("alone", 1); await kv.del("ask"); clearInterval(timer); draw(); }
return { tick, beg, hurry, alone };
};
