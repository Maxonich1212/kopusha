const EXP = new Uint8Array(512), LOG = new Uint8Array(256); { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } }
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0), inv = a => EXP[255 - LOG[a]];
const at = (poly, x) => { let v = 0; for (let j = poly.length - 1; j >= 0; j--) v = mul(v, x) ^ (poly[j] || 0); return v; };
const marks = (b, ec) => { const s = []; for (let i = 0; i < ec; i++) { let v = 0; for (const x of b) v = mul(v, EXP[i]) ^ x; s.push(v); } return s; };
export function mend(b, ec) {
const S = marks(b, ec); if (S.every(x => !x)) return b;
let C = [1], B = [1], L = 0, m = 1, last = 1;
for (let i = 0; i < ec; i++) {
let d = S[i]; for (let j = 1; j <= L; j++) d ^= mul(C[j] || 0, S[i - j]); if (!d) { m++; continue; }
const T = C.slice(), k = mul(d, inv(last)); for (let j = 0; j < B.length; j++) C[j + m] = (C[j + m] || 0) ^ mul(k, B[j]); for (let j = 0; j < C.length; j++) C[j] ||= 0;
if (2 * L <= i) { L = i + 1 - L; B = T; last = d; m = 1; } else m++;
}
if (2 * L > ec) return null; const n = b.length, spots = []; for (let p = 0; p < n; p++) if (!at(C, EXP[(255 - p) % 255])) spots.push(p); if (spots.length !== L) return null;
const O = S.map((_, i) => { let v = 0; for (let j = 0; j <= i; j++) v ^= mul(C[j] || 0, S[i - j]); return v; }), out = b.slice();
for (const p of spots) { const x = EXP[(255 - p) % 255], D = C.map((c, j) => (j & 1 ? c : 0)).slice(1), den = at(D, x); if (!den) return null; out[n - 1 - p] ^= mul(mul(EXP[p], at(O, x)), inv(den)); }
return marks(out, ec).every(x => !x) ? out : null;
}
const EC = { 1: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28], 0: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26], 3: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30], 2: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28] };
const BL = { 1: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8], 0: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16], 3: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20], 2: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25] };
export const MOST = 20, TABLE = { EC, BL };
export const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => (x * y) % 2 + (x * y) % 3, (x, y) => ((x * y) % 2 + (x * y) % 3) % 2, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2];
const plans = new Map(); export function plan(v) {
if (plans.has(v)) return plans.get(v); const n = v * 4 + 17, F = new Uint8Array(n * n), box = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) F[j * n + i] = 1; };
box(0, 0, 9, 9); box(n - 8, 0, 8, 9); box(0, n - 8, 9, 8); box(6, 0, 1, n); box(0, 6, n, 1); if (v > 6) { box(n - 11, 0, 3, 6); box(0, n - 11, 6, 3); }
const al = []; if (v > 1) { const k = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (k * 2 - 2)) * 2; for (let p = n - 7; al.length < k - 1; p -= step) al.unshift(p); al.unshift(6); }
for (const x of al) for (const y of al) if (!(x === 6 && y === 6 || x === 6 && y === n - 7 || x === n - 7 && y === 6)) box(x - 2, y - 2, 5, 5);
const way = []; for (let r = n - 1; r >= 1; r -= 2) { if (r === 6) r = 5; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const x = r - j, y = (r + 1) & 2 ? i : n - 1 - i; if (!F[y * n + x]) way.push(y * n + x); } }
const P = { n, al, way }; plans.set(v, P); return P;
}
export const FORMAT = []; for (const e of [0, 1, 2, 3]) for (let m = 0; m < 8; m++) { const d = e << 3 | m; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; FORMAT.push([(d << 10 | r) ^ 0x5412, e, m]); }
export const spots = n => { const a = [], b = []; for (let i = 0; i < 15; i++) { a.push(i < 6 ? [8, i] : i === 6 ? [8, 7] : i === 7 ? [8, 8] : i === 8 ? [7, 8] : [14 - i, 8]); b.push(i < 8 ? [n - 1 - i, 8] : [8, n - 15 + i]); } return [a, b]; };
const ones = x => { let k = 0; while (x) { x &= x - 1; k++; } return k; };
export function read(M, n) {
const v = (n - 17) / 4; if (v < 1 || v > MOST || v % 1) return null; const P = plan(v), tried = new Set(), fm = [];
for (const c of spots(n)) { let w = 0; c.forEach(([x, y], i) => (w |= M[y * n + x] << i)); for (const [f, e, m] of FORMAT) { const d = ones(f ^ w); if (d < 4) fm.push([d, e, m]); } }
for (const [, e, m] of fm.sort((a, b) => a[0] - b[0])) {
if (tried.has(e * 8 + m)) continue; tried.add(e * 8 + m); const raw = P.way.length >> 3, W = new Uint8Array(raw), mask = MASK[m];
for (let i = 0; i < raw * 8; i++) { const c = P.way[i]; W[i >> 3] |= (M[c] ^ (mask(c % n, c / n | 0) === 0 ? 1 : 0)) << (7 - (i & 7)); }
const ec = EC[e][v - 1], nb = BL[e][v - 1], short = nb - raw % nb, len = Math.floor(raw / nb), blocks = Array.from({ length: nb }, (_, i) => new Uint8Array(len + (i < short ? 0 : 1))); let k = 0;
for (let i = 0; i <= len; i++) for (let b = 0; b < nb; b++) { const dl = blocks[b].length - ec; if (i < dl) blocks[b][i] = W[k++]; }
for (let i = 0; i < ec; i++) for (let b = 0; b < nb; b++) blocks[b][blocks[b].length - ec + i] = W[k++];
const good = blocks.map(b => mend(b, ec)); if (good.some(b => !b)) continue; const t = words(good.flatMap(b => [...b.subarray(0, b.length - ec)]), v); if (t) return t;
}
return null;
}
const AN = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";
function words(B, v) {
let p = 0; const all = B.length * 8, get = k => { let x = 0; while (k--) { x = x << 1 | (B[p >> 3] >> (7 - (p & 7)) & 1); p++; } return x; }, g = v < 10 ? 0 : 1, out = []; const text = s => out.push(...new TextEncoder().encode(s));
while (all - p >= 4) {
const m = get(4); if (!m) break;
if (m === 7) { const a = get(8); if (a & 128) get(a & 64 ? 16 : 8); continue; } if (m === 5 || m === 9) { if (m === 9) get(8); continue; }
if (m === 1) { let c = get([10, 12][g]); if (p + c * 3.3 > all) return null; for (; c >= 3; c -= 3) text(String(get(10)).padStart(3, "0")); if (c === 2) text(String(get(7)).padStart(2, "0")); if (c === 1) text(String(get(4))); }
else if (m === 2) { let c = get([9, 11][g]); if (p + c * 5.5 > all) return null; for (; c >= 2; c -= 2) { const x = get(11); text((AN[x / 45 | 0] || "") + AN[x % 45]); } if (c) text(AN[get(6)] || ""); }
else if (m === 4) { let c = get([8, 16][g]); if (p + c * 8 > all) return null; while (c--) out.push(get(8)); } else return null;
}
return out.length ? new TextDecoder().decode(new Uint8Array(out)) : null;
}
function inky(G, w, h, r, k) {
const I = new Float64Array((w + 1) * (h + 1)), B = new Uint8Array(w * h); for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += G[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
for (let y = 0; y < h; y++) { const a = Math.max(0, y - r) * (w + 1), b = Math.min(h, y + r + 1) * (w + 1), dy = (b - a) / (w + 1); for (let x = 0; x < w; x++) { const c = Math.max(0, x - r), d = Math.min(w, x + r + 1); if (G[y * w + x] * dy * (d - c) < (I[b + d] - I[a + d] - I[b + c] + I[a + c]) * k) B[y * w + x] = 1; } } return B;
}
const fits = r => { const u = r.reduce((a, b) => a + b, 0) / 7; return r.every((x, i) => Math.abs(x - (i === 2 ? 3 : 1) * u) < (i === 2 ? 1.2 : .62) * u + .6) ? u : 0; };
function cross(B, w, h, x, y, dx, dy, max) {
const go = s => { const o = [0, 0, 0]; let a = x, b = y; for (let k = 0; k < 3; k++) { while (a >= 0 && b >= 0 && a < w && b < h && B[b * w + a] === (k === 1 ? 0 : 1)) { if (++o[k] > max) return null; a += dx * s; b += dy * s; } if (!o[k]) return null; } return o; };
const a = go(-1), b = go(1); if (!a || !b) return null; const u = fits([a[2], a[1], a[0] + b[0] - 1, b[1], b[2]]); return u ? { u, c: (b[0] - a[0]) / 2 } : null;
}
function corners(B, w, h) {
const found = [];
for (let y = 1; y < h; y += 1) {
const t = []; let was = 0; const row = y * w; for (let x = 0; x < w; x++) if (B[row + x] !== was) { was = B[row + x]; t.push(x); } if (was) t.push(w);
for (let i = 0; i + 5 < t.length; i += 2) {
const r = [t[i + 1] - t[i], t[i + 2] - t[i + 1], t[i + 3] - t[i + 2], t[i + 4] - t[i + 3], t[i + 5] - t[i + 4]], u = fits(r); if (!u || u < .9) continue;
const cx = (t[i + 2] + t[i + 3] - 1) >> 1, V = cross(B, w, h, cx, y, 0, 1, u * 7); if (!V || V.u > u * 2 || u > V.u * 2) continue; const cy = Math.round(y + V.c), H = cross(B, w, h, cx, cy, 1, 0, u * 7); if (!H) continue;
const X = cx + H.c, Y = y + V.c, q = Math.max(H.u, V.u) * 1.5, f = found.find(f => Math.abs(f.x - X) < q && Math.abs(f.y - Y) < q); if (f) { f.x = (f.x * f.k + X) / (f.k + 1); f.y = (f.y * f.k + Y) / (f.k + 1); f.u = (f.u * f.k + (H.u + V.u) / 2) / (f.k + 1); f.k++; } else found.push({ x: X, y: Y, u: (H.u + V.u) / 2, k: 1 });
}
}
return found.filter(f => f.k > 1).sort((a, b) => b.k / b.u - a.k / a.u).slice(0, 14);
}
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function reach(B, w, h, a, b) {
const d = far(a, b), dx = (b.x - a.x) / d, dy = (b.y - a.y) / d, one = s => { let k = 0, was = 1; for (let i = 0; i < d; i += .5) { const x = Math.round(a.x + dx * s * i), y = Math.round(a.y + dy * s * i), c = x < 0 || y < 0 || x >= w || y >= h ? 0 : B[y * w + x]; if (c !== was) { was = c; if (++k === 3) return i; } } return 0; };
const p = one(1), q = one(-1); return p && q ? (p + q) / 7 : 0;
}
function lens(from, to) {
const A = []; from.forEach(([x, y], i) => { const { x: u, y: v } = to[i]; A.push([x, y, 1, 0, 0, 0, -x * u, -y * u, u], [0, 0, 0, x, y, 1, -x * v, -y * v, v]); });
for (let i = 0; i < 8; i++) { let p = i; for (let j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; if (Math.abs(A[p][i]) < 1e-9) return null; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < 8; j++) if (j !== i) { const f = A[j][i] / A[i][i]; if (f) for (let k = i; k < 9; k++) A[j][k] -= f * A[i][k]; } }
const H = A.map((r, i) => r[8] / r[i]); return (x, y) => { const d = H[6] * x + H[7] * y + 1; return [(H[0] * x + H[1] * y + H[2]) / d, (H[3] * x + H[4] * y + H[5]) / d]; };
}
function grid(B, w, h, a, b, c, n) {
const dot = (x, y) => { x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= w || y >= h ? 0 : B[y * w + x]; }, three = [[3.5, 3.5], [n - 3.5, 3.5], [3.5, n - 3.5]], tries = [];
const far4 = k => { const W = [a, b, c].map(f => f.u ** -k), z = W[1] + W[2] - W[0]; return z > 0 ? { x: (b.x * W[1] + c.x * W[2] - a.x * W[0]) / z, y: (b.y * W[1] + c.y * W[2] - a.y * W[0]) / z } : null; }, flat = [0, .67, 1.2].map(far4).filter(Boolean);
if (n > 21) for (const f of flat) {
const L = lens([...three, [n - 3.5, n - 3.5]], [a, b, c, f]); if (!L) continue; let best = 0, hits = [];
for (let v = -4.5; v <= 4.5; v += .34) for (let u = -4.5; u <= 4.5; u += .34) { let s = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const [x, y] = L(n - 6.5 + u + i, n - 6.5 + v + j); s += dot(x + .5, y + .5) === (Math.max(Math.abs(i), Math.abs(j)) === 1 ? 0 : 1) ? 1 : 0; } if (s > best) { best = s; hits = []; } if (s === best) hits.push([u, v]); }
if (best > 20) { const [u0, v0] = hits.reduce((x, y) => (Math.hypot(...y) < Math.hypot(...x) ? y : x)), near = hits.filter(([u, v]) => Math.hypot(u - u0, v - v0) < 1.3), avg = i => near.reduce((s, z) => s + z[i], 0) / near.length, [x, y] = L(n - 6.5 + avg(0), n - 6.5 + avg(1)); tries.push([best, [n - 6.5, n - 6.5], { x, y }]); }
}
for (const f of flat) tries.push([0, [n - 3.5, n - 3.5], f]);
for (const [, m, p] of tries.sort((x, y) => y[0] - x[0])) {
const L = lens([...three, m], [a, b, c, p]); if (!L) continue; const M = new Uint8Array(n * n);
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (const [i, j, k] of [[.5, .5, 2], [.3, .3, 1], [.7, .3, 1], [.3, .7, 1], [.7, .7, 1]]) { const [X, Y] = L(x + i, y + j); s += dot(X + .5, Y + .5) * k; } M[y * n + x] = s > 3 ? 1 : 0; }
let miss = 0; for (let i = 8; i < n - 8; i++) miss += (M[6 * n + i] !== (i + 1) % 2) + (M[i * n + 6] !== (i + 1) % 2); if (miss > (n - 16) * .7) continue; const t = read(M, n); if (t) return t;
}
return null;
}
export function decode(G, w, h) {
const side = Math.min(w, h);
for (const [r, k] of [[side / 9 | 0, .9], [side / 24 | 0, .94], [side / 4 | 0, .82]]) {
const B = inky(G, w, h, Math.max(8, r), k), F = corners(B, w, h), sets = [];
for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) for (let l = j + 1; l < F.length; l++) {
const T = [F[i], F[j], F[l]], us = T.map(f => f.u); if (Math.max(...us) > 1.9 * Math.min(...us)) continue; const d = [[far(T[1], T[2]), 0], [far(T[0], T[2]), 1], [far(T[0], T[1]), 2]].sort((x, y) => y[0] - x[0]), [hyp, p, q] = d.map(x => x[0]); if (q < 10 * Math.min(...us) || p > 1.7 * q) continue;
const off = Math.abs(hyp * hyp / (p * p + q * q) - 1) + Math.abs(p / q - 1) * .5; if (off < .8) sets.push([off, T[d[0][1]], T[d[1][1]], T[d[2][1]]]);
}
for (const [, a, x, y] of sets.sort((s, t) => s[0] - t[0]).slice(0, 8)) {
const [b, c] = (x.x - a.x) * (y.y - a.y) - (x.y - a.y) * (y.x - a.x) > 0 ? [x, y] : [y, x], u = [reach(B, w, h, a, b), reach(B, w, h, b, a)].filter(Boolean), v = [reach(B, w, h, a, c), reach(B, w, h, c, a)].filter(Boolean); if (!u.length || !v.length) continue; const m = z => z.reduce((s, t) => s + t, 0) / z.length, est = ((far(a, b) / m(u) + far(a, c) / m(v)) / 2 + 7 - 17) / 4;
for (const V of [0, 1, -1, 2, -2].map(i => Math.round(est) + (est < Math.round(est) ? -i : i))) if (V > 0 && V <= MOST) { const t = grid(B, w, h, a, b, c, V * 4 + 17); if (t) return t; }
}
}
return null;
}
export const gray = (d, G = new Uint8Array(d.length >> 2)) => { for (let i = 0, j = 0; j < G.length; i += 4, j++) G[j] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; return G; };
