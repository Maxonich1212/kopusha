const latin = b => { let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return s; };
const raw = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
const glue = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
const MAX = 80e6;
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], CO = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
const tree = L => { const n = new Uint16Array(16), at = new Uint16Array(16), sym = new Uint16Array(L.length); for (const l of L) n[l]++; n[0] = 0; for (let i = 1; i < 16; i++) at[i] = at[i - 1] + n[i - 1]; L.forEach((l, i) => { if (l) sym[at[l]++] = i; }); return { n, sym }; };
let fix = null;
export function inflate(src) {
let p = (src[0] & 15) === 8 && ((src[0] << 8) | src[1]) % 31 === 0 ? 2 : 0, hold = 0, left = 0, out = new Uint8Array(Math.max(1024, src.length * 4)), n = 0;
const bits = k => { while (left < k) { if (p >= src.length) throw 0; hold |= src[p++] << left; left += 8; } const v = hold & ((1 << k) - 1); hold >>>= k; left -= k; return v; };
const sym = t => { let c = 0, f = 0, i = 0; for (let l = 1; l < 16; l++) { c |= bits(1); const k = t.n[l]; if (c - k < f) return t.sym[i + c - f]; i += k; f = (f + k) << 1; c <<= 1; } throw 0; };
const room = k => { if (n + k <= out.length) return; if (n + k > MAX) throw 0; const o = new Uint8Array(Math.max(out.length * 2, n + k)); o.set(out); out = o; };
try {
for (let last = 0; !last;) {
last = bits(1); const kind = bits(2);
if (kind === 0) { hold = left = 0; const len = src[p] | (src[p + 1] << 8); p += 4; const part = src.subarray(p, p + len); room(part.length); out.set(part, n); n += part.length; p += len; if (part.length < len) break; continue; }
if (kind === 3) throw 0; let lit, dst;
if (kind === 1) { fix ||= [tree([...Array(288)].map((_, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8))), tree(Array(30).fill(5))]; [lit, dst] = fix; } else {
const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, c = Array(19).fill(0); for (let i = 0; i < nc; i++) c[CO[i]] = bits(3); const t = tree(c), L = [];
while (L.length < nl + nd) { const s = sym(t); if (s < 16) L.push(s); else { const v = s === 16 ? L.at(-1) : 0, k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); for (let i = 0; i < k; i++) L.push(v); } } lit = tree(L.slice(0, nl)); dst = tree(L.slice(nl, nl + nd)); }
for (;;) { const s = sym(lit); if (s < 256) { room(1); out[n++] = s; continue; } if (s === 256) break; const len = LB[s - 257] + bits(LX[s - 257]), d = sym(dst), far = DB[d] + bits(DX[d]); if (!(far <= n)) throw 0; room(len); for (let i = 0; i < len; i++, n++) out[n] = out[n - far]; }
}
} catch {  }
return out.subarray(0, n);
}
const a85 = b => { const o = []; let v = 0, k = 0; for (const c of b) { if (c === 126) break; if (c === 122 && !k) { o.push(0, 0, 0, 0); continue; } if (c < 33 || c > 117) continue; v = v * 85 + c - 33; if (++k === 5) { o.push(v / 16777216 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255); v = k = 0; } } if (k > 1) { for (let i = k; i < 5; i++) v = v * 85 + 84; o.push(...[v / 16777216 & 255, v >>> 16 & 255, v >>> 8 & 255].slice(0, k - 1)); } return Uint8Array.from(o); };
const ahex = b => { const h = latin(b).split(">")[0].replace(/[^0-9a-f]/gi, ""); return Uint8Array.from((h.length % 2 ? h + "0" : h).match(/../g) || [], x => parseInt(x, 16)); };
function predict(b, o) {
const P = +o.Predictor || 1; if (P < 10) return b; const bpp = Math.max(1, ((+o.Colors || 1) * (+o.BitsPerComponent || 8)) >> 3), w = Math.ceil((+o.Colors || 1) * (+o.BitsPerComponent || 8) * (+o.Columns || 1) / 8), rows = Math.floor(b.length / (w + 1)), out = new Uint8Array(rows * w);
for (let r = 0; r < rows; r++) for (let i = 0, t = b[r * (w + 1)]; i < w; i++) { const x = b[r * (w + 1) + 1 + i], a = i >= bpp ? out[r * w + i - bpp] : 0, u = r ? out[(r - 1) * w + i] : 0, c = r && i >= bpp ? out[(r - 1) * w + i - bpp] : 0, q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c); out[r * w + i] = x + (t === 1 ? a : t === 2 ? u : t === 3 ? (a + u) >> 1 : t === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? u : c) : 0); }
return out;
}
class Ref { constructor(n) { this.n = n; } } class Str { constructor(v) { this.v = v; } } class Op { constructor(v) { this.v = v; } }
const WS = /[\s\0]*(?:%[^\r\n]*[\s\0]*)*/y, NUM = /[+-]?(?:\d+\.?\d*|\.\d+)(?:-\d+)?/y, REF = /[\s\0]+\d+[\s\0]+R(?![A-Za-z])/y, WORD = /[^\s\0()<>[\]{}/%]+/y, END = {};
const ESC = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };
class Lex {
constructor(s, i = 0) { this.s = s; this.i = i; }
re(r) { r.lastIndex = this.i; const m = r.exec(this.s); if (m) this.i = r.lastIndex; return m && m[0]; }
next(deep = 0) {
const s = this.s; this.re(WS); if (this.i >= s.length || deep > 60) return undefined; const c = s[this.i];
if (c === "/") { this.i++; return "/" + (this.re(WORD) || "").replace(/#([0-9a-f]{2})/gi, (m, x) => String.fromCharCode(parseInt(x, 16))); }
if (c === "(") { let d = 1, o = ""; for (this.i++; this.i < s.length; this.i++) { let x = s[this.i]; if (x === "\\") { x = s[++this.i]; if (/[0-7]/.test(x)) { let v = x; while (v.length < 3 && /[0-7]/.test(s[this.i + 1] || "")) v += s[++this.i]; o += String.fromCharCode(parseInt(v, 8) & 255); } else if (x === "\r") { if (s[this.i + 1] === "\n") this.i++; } else if (x !== "\n") o += ESC[x] ?? x ?? ""; continue; } if (x === "(") d++; else if (x === ")" && !--d) { this.i++; break; } o += x; } return new Str(o); }
if (c === "<" && s[this.i + 1] === "<") { this.i += 2; const o = Object.create(null); for (;;) { const k = this.next(deep + 1); if (k === undefined || k === END) return o; const v = this.next(deep + 1); if (v === undefined || v === END) return o; if (typeof k === "string") o[k.slice(1)] = v; } }
if (c === "<") { const e = s.indexOf(">", this.i), h = s.slice(this.i + 1, e < 0 ? s.length : e); this.i = e < 0 ? s.length : e + 1; return new Str(latin(ahex(raw(h)))); }
if (c === ">" && s[this.i + 1] === ">") { this.i += 2; return END; } if (c === "]") { this.i++; return END; }
if (c === "[") { this.i++; const a = []; for (;;) { const v = this.next(deep + 1); if (v === undefined || v === END) return a; a.push(v); } }
if (/[+\-.\d]/.test(c)) { const n = this.re(NUM); if (n !== null) { if (/^\d+$/.test(n) && this.re(REF)) return new Ref(+n); return parseFloat(n); } }
const w = this.re(WORD); if (w === null) { this.i++; return this.next(deep); } return w === "true" ? true : w === "false" ? false : w === "null" ? null : new Op(w);
}
}
const PAD = raw("\x28\xBF\x4E\x5E\x4E\x75\x8A\x41\x64\x00\x4E\x56\xFF\xFA\x01\x08\x2E\x2E\x00\xB6\xD0\x68\x3E\x80\x2F\x0C\xA9\xFE\x64\x53\x69\x7A"), same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const K5 = [...Array(64)].map((_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0), S5 = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
export function md5(b) {
const n = ((b.length + 8) >> 6) + 1, v = new DataView(new ArrayBuffer(n * 64)), m = new Uint8Array(v.buffer); m.set(b); m[b.length] = 128; v.setUint32(n * 64 - 8, b.length * 8, true); let A = 0x67452301, B = 0xefcdab89 | 0, C = 0x98badcfe | 0, D = 0x10325476;
for (let o = 0; o < m.length; o += 64) { let a = A, b = B, c = C, d = D; for (let i = 0; i < 64; i++) { const r = i >> 4, f = r === 0 ? (b & c) | (~b & d) : r === 1 ? (d & b) | (~d & c) : r === 2 ? b ^ c ^ d : c ^ (b | ~d), g = r === 0 ? i : r === 1 ? (5 * i + 1) & 15 : r === 2 ? (3 * i + 5) & 15 : (7 * i) & 15, s = S5[r * 4 + (i & 3)], t = (a + f + K5[i] + v.getInt32(o + g * 4, true)) | 0; a = d; d = c; c = b; b = (b + ((t << s) | (t >>> (32 - s)))) | 0; } A = (A + a) | 0; B = (B + b) | 0; C = (C + c) | 0; D = (D + d) | 0; }
const o = new DataView(new ArrayBuffer(16)); [A, B, C, D].forEach((x, i) => o.setInt32(i * 4, x, true)); return new Uint8Array(o.buffer);
}
const rc4 = (key, b) => { const s = Uint8Array.from({ length: 256 }, (_, i) => i), o = new Uint8Array(b.length); for (let i = 0, j = 0; i < 256; i++) { j = (j + s[i] + key[i % key.length]) & 255; [s[i], s[j]] = [s[j], s[i]]; } for (let k = 0, i = 0, j = 0; k < b.length; k++) { i = (i + 1) & 255; j = (j + s[i]) & 255; [s[i], s[j]] = [s[j], s[i]]; o[k] = b[k] ^ s[(s[i] + s[j]) & 255]; } return o; };
const sub = () => globalThis.crypto.subtle, aesKey = (k, u) => sub().importKey("raw", k, "AES-CBC", false, u);
const shut = async (k, iv, b) => new Uint8Array(await sub().encrypt({ name: "AES-CBC", iv }, await aesKey(k, ["encrypt"]), b)).subarray(0, b.length);
const bare = async (k, iv, b) => { const tail = new Uint8Array(await sub().encrypt({ name: "AES-CBC", iv: b.slice(-16) }, await aesKey(k, ["encrypt"]), new Uint8Array(0))); return new Uint8Array(await sub().decrypt({ name: "AES-CBC", iv }, await aesKey(k, ["decrypt"]), glue(b, tail))); };
const aes = async (k, b) => { const n = b.length - b.length % 16; if (n < 32) return new Uint8Array(0); return bare(k, b.slice(0, 16), b.slice(16, n)); };
const sha = async (n, b) => new Uint8Array(await sub().digest("SHA-" + n, b));
async function hard(R, salt) { let k = await sha(256, salt); if (R < 6) return k; for (let i = 0, last = 0; i < 64 || last > i - 32; i++) { const one = k, b = new Uint8Array(one.length * 64); for (let j = 0; j < 64; j++) b.set(one, j * one.length); const e = await shut(k.slice(0, 16), k.slice(16, 32), b); k = await sha([256, 384, 512][e.subarray(0, 16).reduce((s, x) => s + x, 0) % 3], e); last = e.at(-1); } return k.slice(0, 32); }
async function unlock(E, id) {
const V = +E.V || 0, R = +E.R || 2, str = k => raw(E[k]?.v || ""), O = str("O"), U = str("U"); let key, way = "RC4";
if (V >= 4) { const f = String(E.StmF || "/Identity").slice(1), m = E.CF?.[f]?.CFM; if (f === "Identity") return b => b; way = m === "/AESV2" ? "AES" : m === "/AESV3" ? "AES3" : "RC4"; }
if (V >= 5) { if (!same(await hard(R, U.slice(32, 40)), U.slice(0, 32))) throw new Error("пароль"); key = await bare(await hard(R, U.slice(40, 48)), new Uint8Array(16), str("UE").slice(0, 32)); return b => aes(key, b); }
const n = R === 2 ? 5 : Math.min(16, (V >= 4 ? 128 : +E.Length || 40) / 8), P = E.P | 0; key = md5(glue(PAD, O.slice(0, 32), Uint8Array.of(P, P >> 8, P >> 16, P >> 24), id, R >= 4 && E.EncryptMetadata === false ? Uint8Array.of(255, 255, 255, 255) : new Uint8Array(0))); if (R > 2) for (let i = 0; i < 50; i++) key = md5(key.slice(0, n)); key = key.slice(0, n);
let u; if (R === 2) u = rc4(key, PAD); else { u = md5(glue(PAD, id)); for (let i = 0; i < 20; i++) u = rc4(key.map(x => x ^ i), u); } if (!same(u, U.slice(0, u.length))) throw new Error("пароль");
return (b, num, gen) => { const k = md5(glue(key, Uint8Array.of(num, num >> 8, num >> 16, gen, gen >> 8), way === "AES" ? raw("sAlT") : new Uint8Array(0))).slice(0, Math.min(16, n + 5)); return way === "AES" ? aes(k, b) : rc4(k, b); };
}
class File_ {
static async open(bytes) {
const f = new File_(), s = latin(bytes); if (!/%PDF-/.test(s.slice(0, 2048))) throw new Error("не pdf"); f.all = new Map(); let top = Object.create(null); const packs = [], re = /(?<!\d)(\d{1,9})[\s\0]{1,20}(\d{1,5})[\s\0]{1,20}obj(?![a-z])|trailer(?=[\s\0]{0,20}<<)/g;
for (let m; (m = re.exec(s));) {
const L = new Lex(s, re.lastIndex), v = L.next(); if (!m[1]) { if (v?.Root) top = { ...top, ...v }; re.lastIndex = L.i; continue; } const o = { v, pos: m.index, num: +m[1], gen: +m[2] }; L.re(WS);
if (s.startsWith("stream", L.i) && v && typeof v === "object") { let a = L.i + 6; if (s[a] === "\r") a++; if (s[a] === "\n") a++; let z = typeof v.Length === "number" ? a + v.Length : -1; if (z < a || !/^[\s\0]{0,3}endstream/.test(s.slice(z, z + 14))) { z = s.indexOf("endstream", a); if (z < 0) z = s.length; else if (s[z - 1] === "\n") z -= s[z - 2] === "\r" ? 2 : 1; } o.data = bytes.subarray(a, z); L.i = z; if (v.Type === "/XRef" && v.Root) top = { ...top, ...v }; if (v.Type === "/ObjStm") packs.push(o); }
f.all.set(o.num, o); re.lastIndex = Math.max(re.lastIndex, L.i);
}
f.top = top; if (top.Encrypt) { const E = f.get(top.Encrypt), id = f.get(top.ID); if (E) f.open = await unlock(Object.fromEntries(Object.entries(E).map(([k, v]) => [k, f.get(v)])), raw(id?.[0]?.v || "")); }
for (const p of packs) { const t = latin(await f.read(p)), L = new Lex(t), at = []; for (let i = 0; i < (+f.get(p.v.N) || 0); i++) at.push([L.next(), L.next()]); for (const [num, off] of at) { if (typeof num !== "number" || f.all.get(num)?.pos > p.pos) continue; f.all.set(num, { v: new Lex(t, (+f.get(p.v.First) || 0) + off).next(), pos: p.pos, num, gen: 0 }); } }
return f;
}
get(v) { for (let i = 0; v instanceof Ref && i < 20; i++) v = this.all.get(v.n)?.v; return v; }
obj(v) { let o = null; for (let i = 0; v instanceof Ref && i < 20; i++) { o = this.all.get(v.n); v = o?.v; } return o; }
async read(o) {
if (!o?.data) return new Uint8Array(0); if (o.out) return o.out; let b = o.data; if (this.open && o.v.Type !== "/XRef") b = await this.open(b, o.num, o.gen); const list = x => { const v = this.get(x); return Array.isArray(v) ? v.map(y => this.get(y)) : v === undefined || v === null ? [] : [v]; }, P = list(o.v.DecodeParms);
for (const [i, n] of list(o.v.Filter).entries()) { if (n === "/FlateDecode" || n === "/Fl") { b = inflate(b); if (P[i]) b = predict(b, P[i]); } else if (n === "/ASCII85Decode" || n === "/A85") b = a85(b); else if (n === "/ASCIIHexDecode" || n === "/AHx") b = ahex(b); else if (n !== "/Crypt") return new Uint8Array(0); } return (o.out = b);
}
pages() {
const out = [], seen = new Set(), walk = (r, up) => { const v = this.get(r); if (!v || seen.has(v) || out.length > 1500) return; seen.add(v); const o = { ...up, ...Object.fromEntries(["Resources", "Rotate", "MediaBox"].filter(k => v[k] !== undefined).map(k => [k, v[k]])) }, kids = this.get(v.Kids); if (Array.isArray(kids)) for (const k of kids) walk(k, o); else if (v.Type === "/Page" || v.Contents) out.push({ ...o, Contents: v.Contents }); };
walk(this.get(this.top.Root)?.Pages, {}); if (!out.length) for (const o of [...this.all.values()].sort((a, b) => a.num - b.num)) if (o.v?.Type === "/Page") out.push(o.v); return out;
}
}
const CP = (() => { try { const d = new TextDecoder("windows-1251"), w = new TextDecoder("windows-1252"), a = Uint8Array.from({ length: 256 }, (_, i) => i); return { cyr: [...a].map(x => d.decode(Uint8Array.of(x))), win: [...a].map(x => w.decode(Uint8Array.of(x))) }; } catch { return { cyr: [], win: [] }; } })();
const GLYPH = { space: " ", exclam: "!", quotedbl: '"', numbersign: "#", dollar: "$", percent: "%", ampersand: "&", quotesingle: "'", parenleft: "(", parenright: ")", asterisk: "*", plus: "+", comma: ",", hyphen: "-", minus: "−", period: ".", slash: "/", zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", colon: ":", semicolon: ";", less: "<", equal: "=", greater: ">", question: "?", at: "@", underscore: "_", guillemotleft: "«", guillemotright: "»", endash: "–", emdash: "—", quotedblleft: "“", quotedblright: "”", quotedblbase: "„", quoteright: "’", quoteleft: "‘", bullet: "•", periodcentered: "·", ellipsis: "…", nbspace: " ", uni00A0: " ", section: "§", Euro: "€", multiply: "×", bar: "|", numero: "№", afii61352: "№", afii10023: "Ё", afii10071: "ё", rouble: "₽", ruble: "₽" };
const glyph = n => { if (GLYPH[n]) return GLYPH[n]; if (/^[A-Za-z]$/.test(n)) return n; let m; if ((m = /^(?:uni|u)([0-9A-F]{4,6})/.exec(n))) return String.fromCodePoint(Math.min(0x10ffff, parseInt(m[1].slice(0, n.startsWith("uni") ? 4 : 6), 16))); if ((m = /^afii(\d+)$/.exec(n))) { const k = +m[1]; if (k >= 10017 && k <= 10022) return String.fromCharCode(0x410 + k - 10017); if (k >= 10024 && k <= 10049) return String.fromCharCode(0x416 + k - 10024); if (k >= 10065 && k <= 10070) return String.fromCharCode(0x430 + k - 10065); if (k >= 10072 && k <= 10097) return String.fromCharCode(0x436 + k - 10072); } return ""; };
const code = s => { let n = 0; for (let i = 0; i < s.length; i++) n = n * 256 + s.charCodeAt(i); return n; }, utf = s => { let o = ""; for (let i = 0; i + 1 < s.length; i += 2) o += String.fromCharCode(s.charCodeAt(i) << 8 | s.charCodeAt(i + 1)); return s.length === 1 ? s : o; };
function cmap(text) {
const L = new Lex(text), to = new Map(), cid = [], size = []; let st = [];
for (let n = 0; n < 2e6; n++) {
const v = L.next(); if (v === undefined) break; if (!(v instanceof Op)) { st.push(v); continue; } const a = st; st = [];
if (v.v === "endcodespacerange") for (let i = 0; i + 1 < a.length; i += 2) size.push([a[i].v?.length || 1, code(a[i].v || ""), code(a[i + 1].v || "")]);
else if (v.v === "endbfchar") for (let i = 0; i + 1 < a.length; i += 2) to.set(code(a[i].v || ""), a[i + 1] instanceof Str ? utf(a[i + 1].v) : glyph(String(a[i + 1]).slice(1)));
else if (v.v === "endbfrange") for (let i = 0; i + 2 < a.length; i += 3) { const lo = code(a[i].v || ""), hi = Math.min(code(a[i + 1].v || ""), lo + 65535), t = a[i + 2]; for (let c = lo; c <= hi; c++) if (Array.isArray(t)) { if (t[c - lo] instanceof Str) to.set(c, utf(t[c - lo].v)); } else if (t instanceof Str) { const u = utf(t.v); to.set(c, u.slice(0, -1) + String.fromCharCode(u.charCodeAt(u.length - 1) + c - lo)); } }
else if (v.v === "endcidrange") for (let i = 0; i + 2 < a.length; i += 3) cid.push([code(a[i].v || ""), code(a[i + 1].v || ""), a[i + 2]]); else if (v.v === "endcidchar") for (let i = 0; i + 1 < a.length; i += 2) cid.push([code(a[i].v || ""), code(a[i].v || ""), a[i + 1]]);
}
return { to, cid, size };
}
async function font(F, ref) {
const f = F.get(ref) || {}, tu = F.obj(f.ToUnicode), uni = tu?.data ? cmap(latin(await F.read(tu))) : null, zero = { uni, bad: 0 };
if (f.Subtype === "/Type0") {
const d = F.get(F.get(f.DescendantFonts)?.[0]) || {}, W = new Map(), w = F.get(d.W) || [], dw = F.get(d.DW) ?? 1000, enc = F.obj(f.Encoding), map = enc?.data ? cmap(latin(await F.read(enc))) : null;
for (let i = 0; i < w.length;) { const a = F.get(w[i]), b = F.get(w[i + 1]); if (Array.isArray(b)) { b.forEach((x, k) => W.set(a + k, F.get(x))); i += 2; } else { const x = F.get(w[i + 2]); for (let c = a; c <= Math.min(b, a + 65535); c++) W.set(c, x); i += 3; } }
const one = (map || uni)?.size.length && (map || uni).size.every(x => x[0] === 1) && map, cidOf = c => { if (!map) return c; const r = map.cid.find(x => c >= x[0] && c <= x[1]); return r ? r[2] + c - r[0] : c; };
return { ...zero, step: one ? 1 : 2, wide: c => (W.get(cidOf(c)) ?? dw) / 1000, char: c => uni?.to.get(c) ?? (/UCS2|UTF16/.test(f.Encoding) ? String.fromCharCode(c) : "") };
}
const e = F.get(f.Encoding), dif = new Map(), base = e && typeof e === "object" ? e.BaseEncoding : e; if (e && typeof e === "object") { let c = 0; for (const x of F.get(e.Differences) || []) typeof x === "number" ? (c = x) : typeof x === "string" && dif.set(c++, x.slice(1)); }
const W = F.get(f.Widths) || [], from = F.get(f.FirstChar) || 0, miss = F.get(F.get(f.FontDescriptor)?.MissingWidth) ?? 0, k = f.Subtype === "/Type3" ? Math.abs(F.get(f.FontMatrix)?.[0] || .001) : .001, cyr = !dif.size && !uni && (!base || /cyr|1251/i.test(f.BaseFont || ""));
return { ...zero, step: 1, wide: c => (F.get(W[c - from]) ?? (miss || (W.length ? 0 : 500))) * k, char: c => uni?.to.get(c) ?? (dif.has(c) ? glyph(dif.get(c)) : (cyr ? CP.cyr : CP.win)[c] ?? "") };
}
const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
async function draw(F, text, res, ctm, out, fonts, deep = 0) {
const L = new Lex(text), R = F.get(res) || {}, FN = F.get(R.Font) || {}, XO = F.get(R.XObject) || {}, keep = []; let st = [], g = { m: ctm, f: null, z: 0, c: 0, w: 0, h: 1, l: 0, r: 0 }, tm = [1, 0, 0, 1, 0, 0], lm = tm;
const show = s => { const f = g.f; if (!f || !(s instanceof Str)) return; const t = s.v; for (let i = 0; i + f.step <= t.length; i += f.step) {
const c = f.step === 2 ? t.charCodeAt(i) << 8 | t.charCodeAt(i + 1) : t.charCodeAt(i), w = f.wide(c) * g.z, ch = f.char(c), m = mul(mul([g.h, 0, 0, 1, 0, g.r], tm), g.m), size = Math.hypot(m[2], m[3]) * Math.abs(g.z); if (!ch) f.bad++;
if (ch && Math.abs(m[1]) < Math.abs(m[0]) * .05 && m[0] * g.z > 0 && out.length < 3e6) out.push({ x: m[4], x2: m[4] + w * m[0], y: m[5], z: size, t: ch }); else if (!ch && Math.abs(m[1]) < Math.abs(m[0]) * .05) out.lost = (out.lost || 0) + 1;
tm = mul([1, 0, 0, 1, (w + g.c + (c === 32 && f.step === 1 ? g.w : 0)) * g.h, 0], tm); } };
const line = (x, y) => { lm = mul([1, 0, 0, 1, x, y], lm); tm = lm; }, n = i => (typeof st[i] === "number" ? st[i] : 0);
for (let k = 0; k < 3e6; k++) {
const v = L.next(); if (v === undefined) break; if (!(v instanceof Op)) { if (v !== END) st.push(v); if (st.length > 64) st.shift(); continue; }
switch (v.v) {
case "q": keep.push({ ...g }); break; case "Q": if (keep.length) g = keep.pop(); break; case "cm": g.m = mul(st.slice(-6).map(Number), g.m); break;
case "BT": tm = lm = [1, 0, 0, 1, 0, 0]; break; case "Tc": g.c = n(0); break; case "Tw": g.w = n(0); break; case "Tz": g.h = n(0) / 100; break; case "TL": g.l = n(0); break; case "Ts": g.r = n(0); break;
case "Tf": { const r = FN[String(st[0]).slice(1)], key = r instanceof Ref ? r.n : r; if (r !== undefined) { if (!fonts.has(key)) fonts.set(key, await font(F, r)); g.f = fonts.get(key); } else g.f = null; g.z = n(1); break; }
case "Td": line(n(0), n(1)); break; case "TD": g.l = -n(1); line(n(0), n(1)); break; case "Tm": if (st.length >= 6) tm = lm = st.slice(-6).map(Number); break; case "T*": line(0, -g.l); break;
case "Tj": show(st.at(-1)); break; case "'": line(0, -g.l); show(st.at(-1)); break; case '"': g.w = n(0); g.c = n(1); line(0, -g.l); show(st[2]); break;
case "TJ": for (const x of Array.isArray(st.at(-1)) ? st.at(-1) : []) typeof x === "number" ? (tm = mul([1, 0, 0, 1, -x / 1000 * g.z * g.h, 0], tm)) : show(x); break;
case "Do": { const o = F.obj(XO[String(st[0]).slice(1)]); if (o?.v?.Subtype === "/Form" && deep < 6) await draw(F, latin(await F.read(o)), o.v.Resources || res, mul((F.get(o.v.Matrix) || [1, 0, 0, 1, 0, 0]).map(Number), g.m), out, fonts, deep + 1); break; }
case "ID": { const e = /[\s\0]EI(?=[\s\0]|$)/g; e.lastIndex = L.i; const m = e.exec(text); L.i = m ? e.lastIndex : text.length; break; }
}
st = [];
}
}
export const cell = w => ({ x: w[0]?.x, x2: Math.max(...w.map(y => y.x2)), t: w.map(y => y.t).join(" "), w });
export function lines(ch) {
const rows = []; for (const c of ch.sort((a, b) => b.y - a.y || a.x - b.x)) { const r = rows.at(-1); if (r && r.y - c.y <= Math.max(.9, Math.min(r.z, c.z) * .28)) { r.c.push(c); if (c.z > r.z && c.t.trim()) r.z = c.z; } else rows.push({ y: c.y, z: c.z, c: [c] }); }
return rows.map(r => {
const cells = []; let w = null, cut = false, p = null;
for (const c of r.c.sort((a, b) => a.x - b.x)) { if (!c.t.trim()) { cut = true; continue; } if (p && p.t === c.t && Math.abs(c.x - p.x) < c.z * .12) continue;
const gap = w ? c.x - w.x2 : 1e9, z = Math.min(c.z, p?.z || c.z); const a = w?.w.at(-1); if (gap > z * .75) cells.push(w = { x: c.x, x2: c.x2, w: [{ x: c.x, x2: c.x2, t: c.t }] }); else { if (cut || gap > z * .17) w.w.push({ x: c.x, x2: c.x2, t: c.t }); else { a.t += c.t; a.x2 = Math.max(a.x2, c.x2); } w.x2 = Math.max(w.x2, c.x2); } cut = false; p = c; }
return { y: r.y, z: r.z, cells: cells.map(x => cell(x.w.map(y => ({ ...y, t: y.t.replace(/[\u00ad\u200b\ufeff\u00b9\u00b2\u00b3]/g, "").replace(/[\u00a0\u202f\u2009]/g, " ").trim() })).filter(y => y.t))).filter(x => x.t) };
}).filter(r => r.cells.length);
}
export async function readPdf(bytes) {
const F = await File_.open(bytes), fonts = new Map(), out = []; let lost = 0, got = 0;
for (const p of F.pages()) {
const turn = ((+F.get(p.Rotate) || 0) % 360 + 360) % 360, m = { 0: [1, 0, 0, 1, 0, 0], 90: [0, -1, 1, 0, 0, 0], 180: [-1, 0, 0, -1, 0, 0], 270: [0, 1, -1, 0, 0, 0] }[turn] || [1, 0, 0, 1, 0, 0], c = F.get(p.Contents); let ch = [], t = "";
for (const x of Array.isArray(c) ? c : [p.Contents]) t += latin(await F.read(F.obj(x))) + "\n"; await draw(F, t, p.Resources, m, ch, fonts); if (turn && ch.length < 20) await draw(F, t, p.Resources, [1, 0, 0, 1, 0, 0], ch = [], fonts); lost += ch.lost || 0; got += ch.length; out.push(lines(ch));
}
if (lost > 20 && lost > got) throw new Error("буквы"); if (!out.length) throw new Error("битый"); if (got < 20) throw new Error("картинка"); return out;
}
