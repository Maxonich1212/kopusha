const TD = new TextDecoder(), TE = new TextEncoder(), MAX = 250e6;
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c; } return t; })();
const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
const pipe = async (b, s) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
const esc = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const un = s => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (m, x, d, n) => x ? String.fromCodePoint(parseInt(x, 16)) : d ? String.fromCodePoint(+d) : { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }[n] ?? m).replace(/_x([0-9A-F]{4})_/g, (m, x) => String.fromCharCode(parseInt(x, 16)));
const texts = x => un([...x.replace(/<rPh[\s\S]*?<\/rPh>/g, "").matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m => m[1]).join(""));
const CELL = /<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, RE = {}, attr = (s, n) => (RE[n] ??= new RegExp(`(?:^|\\s)${n}="([^"]*)"`)).exec(s)?.[1];
export class Book {
static async open(bytes) {
const b = new Book(), v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength); let e = bytes.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("zip");
b.files = new Map(); let p = v.getUint32(e + 16, true);
for (let i = v.getUint16(e + 10, true); i > 0; i--) {
if (v.getUint32(p, true) !== 0x02014b50) throw new Error("zip"); const nl = v.getUint16(p + 28, true), lo = v.getUint32(p + 42, true), size = v.getUint32(p + 20, true), from = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
b.files.set(TD.decode(bytes.subarray(p + 46, p + 46 + nl)), { method: v.getUint16(p + 10, true), crc: v.getUint32(p + 16, true), full: v.getUint32(p + 24, true), time: v.getUint32(p + 12, true), data: bytes.subarray(from, from + size) }); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
}
const wb = await b.text("xl/workbook.xml"), rel = new Map([...(await b.text("xl/_rels/workbook.xml.rels")).matchAll(/<Relationship\s([^>]*)>/g)].map(m => [attr(m[1], "Id"), attr(m[1], "Target")]));
b.sheets = new Map([...wb.matchAll(/<sheet\s([^>]*)>/g)].map(m => { const t = rel.get(attr(m[1], "r:id")) || ""; return [un(attr(m[1], "name") || ""), t.startsWith("/") ? t.slice(1) : "xl/" + t]; }));
b.strings = b.files.has("xl/sharedStrings.xml") ? [...(await b.text("xl/sharedStrings.xml")).matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)].map(m => texts(m[1] || "")) : []; return b;
}
async text(name) { const f = this.files.get(name); if (!f) throw new Error("нет " + name); if (f.text === undefined) { if (f.full > MAX) throw new Error("слишком большой"); f.text = TD.decode(f.method ? await pipe(f.data, new DecompressionStream("deflate-raw")) : f.data); } return f.text; }
set(name, text) { Object.assign(this.files.get(name), { text, dirty: true }); }
async cells(sheet, want) {
const out = new Map(); for (const m of (await this.text(this.sheets.get(sheet))).matchAll(CELL)) {
const r = attr(m[1], "r"), k = /^([A-Z]+)(\d+)$/.exec(r || ""); if (!k || !want(k[1], +k[2]) || !m[2]) continue; const t = attr(m[1], "t"), v = /<v>([\s\S]*?)<\/v>/.exec(m[2])?.[1];
const x = t === "inlineStr" ? texts(m[2]) : v === undefined || t === "e" ? null : t === "s" ? this.strings[+v] : t === "str" ? un(v) : t === "b" ? +v : Number(v); if (x !== null && x !== undefined && x !== "" && !Number.isNaN(x)) out.set(r, x);
} return out;
}
async put(sheet, values) {
const f = this.sheets.get(sheet), seen = new Set(); this.set(f, (await this.text(f)).replace(CELL, (all, a) => {
const r = attr(a, "r"); if (!values.has(r)) return all; seen.add(r); const v = values.get(r), s = attr(a, "s"), h = `<c r="${r}"${s ? ` s="${s}"` : ""}`;
return v === null || v === undefined || v === "" ? h + "/>" : typeof v === "number" ? `${h}><v>${v}</v></c>` : `${h} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`; }));
for (const [r, v] of values) if (!seen.has(r) && v !== null && v !== undefined && v !== "") throw new Error(`нет клетки ${sheet}!${r}`);
}
async table(sheet, rows) {
const f = this.sheets.get(sheet), body = rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => `<c r="${"ABCD"[j]}${i + 1}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`).join("")}</row>`).join("");
this.set(f, (await this.text(f)).replace(/<dimension [^>]*\/>/, "").replace(/<sheetData(?:\/>|>[\s\S]*<\/sheetData>)/, () => `<sheetData>${body}</sheetData>`));
}
async bytes() {
const wb = "xl/workbook.xml", t = await this.text(wb), calc = '<calcPr calcId="191029" fullCalcOnLoad="1"/>'; this.set(wb, /<calcPr[\s\S]*?\/>/.test(t) ? t.replace(/<calcPr[\s\S]*?\/>/, calc) : t.replace("</workbook>", calc + "</workbook>"));
const out = [], dir = []; let at = 0, n = 0; for (const [name, f] of this.files) {
if (f.dirty) { const raw = TE.encode(f.text); Object.assign(f, { crc: crc(raw), full: raw.length, data: await pipe(raw, new CompressionStream("deflate-raw")), method: 8, dirty: false }); }
const nb = TE.encode(name), l = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46)); l.setUint32(0, 0x04034b50, true); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true);
for (const [v, o] of [[l, 4], [d, 6]]) { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 4, f.method, true); v.setUint32(o + 6, f.time, true); v.setUint32(o + 10, f.crc, true); v.setUint32(o + 14, f.data.length, true); v.setUint32(o + 18, f.full, true); v.setUint16(o + 22, nb.length, true); }
d.setUint32(42, at, true); out.push(new Uint8Array(l.buffer), nb, f.data); dir.push(new Uint8Array(d.buffer), nb); at += 30 + nb.length + f.data.length; n++;
}
const size = dir.reduce((a, x) => a + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, n, true); e.setUint16(10, n, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
return new Uint8Array(await new Blob([...out, ...dir, new Uint8Array(e.buffer)]).arrayBuffer());
}
}
