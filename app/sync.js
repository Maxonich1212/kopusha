import { clean, merge } from "./store.js";
const ABC = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ", enc = new TextEncoder();
export const newKey = () => [...crypto.getRandomValues(new Uint8Array(32))].map(b => ABC[b & 31]).join("").match(/.{4}/g).join("-");
export const tidyKey = x => String(x || "").toUpperCase().replace(/[^2-9A-Z]/g, "");
async function keys(code) {
const raw = await crypto.subtle.importKey("raw", enc.encode(tidyKey(code)), "HKDF", false, ["deriveKey", "deriveBits"]), p = i => ({ name: "HKDF", hash: "SHA-256", salt: enc.encode("mozhno-v1"), info: enc.encode(i) });
const room = [...new Uint8Array(await crypto.subtle.deriveBits(p("room"), raw, 256))].map(b => b.toString(16).padStart(2, "0")).join("");
return { room, key: await crypto.subtle.deriveKey(p("data"), raw, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]) };
}
const pipe = async (b, s) => { let n = 0; const cap = new TransformStream({ transform(c, out) { n += c.length; if (n > 64e6) throw new Error("слишком большая копия"); out.enqueue(c); } }); return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s).pipeThrough(cap)).arrayBuffer()); };
export async function seal(key, list) { const iv = crypto.getRandomValues(new Uint8Array(12)), z = await pipe(enc.encode(JSON.stringify(list)), new CompressionStream("gzip")), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, z)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return o; }
export async function unseal(key, b) { const z = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, key, b.slice(12)); return JSON.parse(new TextDecoder().decode(await pipe(z, new DecompressionStream("gzip")))); }
export class Sync {
constructor(data, say, get = (...a) => fetch(...a)) { this.data = data; this.say = say; this.get = get; this.busy = false; }
async use(code) { this.k = code ? await keys(code) : null; this.code = code; this.last = null; }
soon() { clearTimeout(this.t); if (this.k) this.t = setTimeout(() => this.run(), 1500); }
async run(quiet) {
if (!this.k) return; if (this.busy) { this.again ||= !quiet; return; } this.busy = true; if (!quiet) this.say("Обмениваюсь записями"); const k = this.k;
try {
for (let i = 0; i < 6; i++) {
const r = await this.get(`/api/room/${k.room}`, { cache: "no-store", headers: this.last ? { "X-Have": String(this.last.rev) } : {} }); if (r.status === 401) return this.say("Нужно войти снова"); if (r.status === 403) return this.say("Общий бюджет сейчас закрыт"); if (!r.ok) throw 0; if (k !== this.k) return;
const rev = Number(r.headers.get("x-rev") || 0); let there = new Map();
if (r.status === 204) there = this.last.map; else if (rev) { try { there = clean(await unseal(k.key, new Uint8Array(await r.arrayBuffer()))); } catch { return this.say("Общая копия не читается, проверь ключ"); } this.data.absorb(there); }
this.last = rev ? { rev, map: there } : null; const all = merge(this.data.map, there); if (all.size === there.size && [...all].every(([id, x]) => there.get(id)?.u === x.u)) return this.say("Записи общие");
const w = await this.get(`/api/room/${k.room}`, { method: "PUT", headers: { "X-Rev": String(rev) }, body: await seal(k.key, [...all.values()]) });
if (w.status === 409) continue; if (!w.ok) throw 0; this.last = { rev: (await w.json()).rev, map: all }; return this.say("Записи общие");
}
} catch { this.say("Нет связи, обмен будет позже"); } finally { this.busy = false; if (this.again) { this.again = false; this.soon(); } }
}
}
