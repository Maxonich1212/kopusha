import { still } from "/kopusha/live.js";
const box = document.getElementById("flow"), cv = box.querySelector("canvas"), x = cv.getContext("2d"), tel = box.querySelector(".fp"), mac = box.querySelector(".mac"), lid = box.querySelector(".lid");
const rub = n => `${String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0")}\u00a0₽`, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ends = [tel, mac];
const own = s => ends.map(e => e.querySelector(s)), lists = own("[data-list]"), ins = own("[data-in]"), lefts = own("[data-left]"),
first = lists.map(l => l.innerHTML), START = 3110;
const ACTS = [[0, "кофе", 250, "Кафе"], [1, "такси", 480, "Транспорт"], [0, "продукты", 1240, "Продукты"], [1, "кино", 600, "Отдых"]];
let T = 0, on = false, raf = 0, last = 0, coin = null, pump = .35, W = 0, H = 0, tall = false, knots = []; const waits = [], wait = s => new Promise(ok => waits.push({ at: T + s, ok }));
const roll = { from: START, to: START, at: -9 };
function measure() {
const b = box.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; cv.width = Math.round(W * k); cv.height = Math.round(H * k); x.setTransform(k, 0, 0, k, 0, 0);
const r = e => { const q = e.getBoundingClientRect(); return { l: q.left - b.left, t: q.top - b.top, r: q.right - b.left, b: q.bottom - b.top, w: q.width, h: q.height }; }, p = r(tel), m = r(mac), d = r(lid); tall = p.t > d.t + d.h * .5;
if (tall) { const A = [p.r - 5, p.t + p.h * .5], B = [d.l + d.w * .8, m.b - 5], g = B[0] - A[0], v = p.b - A[1]; knots = [[A[0] - 30, A[1] - 10], A, [A[0] + g * .36, A[1] + v * .5], [A[0] + g * .86, A[1] + v * .46], [B[0] + W * .03, (A[1] + B[1]) / 2 + 6], B, [B[0], B[1] - 40]]; }
else { const A = [p.r - 5, p.t + p.h * .7], B = [d.l + 6, d.t + d.h * .7], g = B[0] - A[0]; const q = Math.min(g * .25, d.h * .27), cx = A[0] + g * .47, cy = d.t + d.h * .4, y = A[1], o = a => [cx + q * Math.cos(a), cy - q * Math.sin(a)], w = Math.PI / 4; knots = [[A[0] - 60, y - 4], A, [cx + q * .1, cy + q * 1.02], o(-w * .7), o(w * .25), o(w * 1.15), o(w * 2.05), o(w * 2.95), o(w * 3.85), o(w * 4.75), [cx - q * .02, cy + q * 1.42], [cx + q * .95, cy + q * 1.72], B, [B[0] + 60, B[1] - 6]]; }
}
function line() {
const n = knots.length, P = knots.map(([a, b], i) => i > 1 && i < n - 2 ? [a + Math.sin(T * 1.1 + i * 1.7) * 2.6, b + Math.cos(T * .9 + i * 2.1) * 3.4] : [a, b]), raw = [];
for (let i = 1; i < n - 2; i++) for (let j = 0; j < 40; j++) { const t = j / 40, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]], q = m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); raw.push([q(0), q(1)]); }
raw.push(P[n - 2]); const S = [0]; for (let i = 1; i < raw.length; i++) S.push(S[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
const L = S.at(-1), N = Math.round(L / 4), out = []; for (let i = 0, k = 0; i <= N; i++) { const s = L * i / N; while (k < S.length - 2 && S[k + 1] < s) k++; const f = (s - S[k]) / (S[k + 1] - S[k] || 1); out.push({ s, x: raw[k][0] + (raw[k + 1][0] - raw[k][0]) * f, y: raw[k][1] + (raw[k + 1][1] - raw[k][1]) * f }); }
out.forEach((p, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(N, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; p.nx = -(b.y - a.y) / d; p.ny = (b.x - a.x) / d; }); return { P: out, L };
}
const side = (P, r, k) => P.map(p => [p.x + p.nx * r(p) * k, p.y + p.ny * r(p) * k]), trace = q => q.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b));
const body = (P, r) => { x.beginPath(); trace(side(P, r, 1)); side(P, r, -1).reverse().forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); };
function money(p, C, sum) {
x.save(); const h = x.createRadialGradient(p.x - C * .35, p.y - C * .4, C * .1, p.x, p.y, C); h.addColorStop(0, "#FFF0A0"); h.addColorStop(.55, "#F7D32E"); h.addColorStop(1, "#E9B414"); x.beginPath(); x.arc(p.x, p.y, C, 0, 7); x.fillStyle = h; x.fill(); x.lineWidth = 1.4; x.strokeStyle = "rgb(160 112 0 / .5)"; x.stroke();
const z = C * .74, t = String(sum).replace(/\B(?=(\d{3})+$)/g, " "); x.font = `900 ${z}px Unbounded, system-ui`; const w = x.measureText(t).width; if (w > C * 1.62) x.font = `900 ${z * C * 1.62 / w}px Unbounded, system-ui`; x.fillStyle = "#3A2A00"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, p.x, p.y + .5); x.restore();
}
function draw() {
x.clearRect(0, 0, W, H); if (!knots.length) return; const { P, L } = line(), R = clamp(W * .0145, 9.5, 15), C = R * 1.55, c = coin && { ...coin, s: L * (coin.dir ? 1 - coin.p : coin.p) }, dir = coin?.dir ? -1 : 1;
const r = p => R * (1 + .13 * pump * Math.sin(p.s / 17 - dir * T * 7)) + (c ? (C + 5 - R) * Math.exp(-(((p.s - c.s) / (C * 1.15)) ** 2)) : 0), inner = p => r(p) - 3.5;
const g = x.createLinearGradient(P[0].x, P[0].y, P.at(-1).x, P.at(-1).y); g.addColorStop(0, "#5A4FDB"); g.addColorStop(.5, "#7C72F0"); g.addColorStop(1, "#4A40C4");
const cut = tall ? P.length : Math.round(P.length * .52), at = c && clamp(Math.round(c.s / L * (P.length - 1)), 0, P.length - 1), parts = tall ? [[0, P.length]] : [[0, cut + 2], [cut, P.length]];
for (const [from, to] of parts) {
const Q = P.slice(from, to); for (const [dy, more, a] of [[12, 1, .05], [9, 3, .05], [6, 2, .07]]) { x.save(); x.translate(0, dy); body(Q, p => r(p) + more); x.fillStyle = `rgb(43 41 129 / ${a})`; x.fill(); x.restore(); }
body(Q, r); x.fillStyle = "rgb(246 246 255 / .94)"; x.fill(); x.lineWidth = 1.2; x.strokeStyle = "rgb(90 79 219 / .4)"; for (const k of [1, -1]) { x.beginPath(); trace(side(Q, r, k)); x.stroke(); } body(Q, inner); x.fillStyle = g; x.fill();
x.save(); body(Q, inner); x.clip(); x.lineCap = "round"; x.beginPath(); trace(P.map(p => [p.x, p.y])); x.lineWidth = R * .62; x.strokeStyle = "rgb(255 255 255 / .2)"; x.setLineDash([22, 30]); x.lineDashOffset = -dir * T * (46 + 70 * pump); if (from) { x.beginPath(); trace(Q.map(p => [p.x, p.y])); x.lineDashOffset += Q[0].s; } x.stroke(); x.restore();
if (c && at >= from - 8 && at < to + 8) money(P[at], C, c.sum);
const up = p => (p.ny < 0 || (Math.abs(p.ny) < .2 && p.nx < 0) ? 1 : -1); x.beginPath(); let was = 0; for (const p of Q) { const k = up(p) * r(p) * .58, a = p.x + p.nx * k, b = p.y + p.ny * k; was === up(p) ? x.lineTo(a, b) : x.moveTo(a, b); was = up(p); } x.lineWidth = R * .22; x.lineCap = "butt"; x.strokeStyle = "rgb(255 255 255 / .55)"; x.stroke();
}
for (const p of [P[2], P.at(-3)]) { x.save(); x.translate(p.x, p.y); x.rotate(Math.atan2(p.nx, -p.ny) + Math.PI); const w = 13, h = (R + 6) * 2, q = x.createLinearGradient(0, -h / 2, 0, h / 2); q.addColorStop(0, "#4A4390"); q.addColorStop(.35, "#2B2981"); q.addColorStop(1, "#1B1048"); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 5); x.fillStyle = q; x.fill(); x.beginPath(); x.roundRect(-w / 2 + 3, -h / 2 + 4, 2.5, h - 8, 2); x.fillStyle = "rgb(255 255 255 / .28)"; x.fill(); x.restore(); }
}
function step(n) {
if (!on || document.hidden) return void (raf = 0); raf = requestAnimationFrame(step); const dt = Math.min(.05, (n - last) / 1000); last = n; T += dt;
if (coin) { const t = clamp((T - coin.at) / coin.long, 0, 1); coin.p = t + Math.sin(t * Math.PI * 8) * .028 * Math.sin(t * Math.PI); }
pump += ((coin ? 1 : .35) - pump) * Math.min(1, dt * 5);
if (T - roll.at < .7) { const t = (T - roll.at) / .6, v = Math.round(roll.from + (roll.to - roll.from) * (1 - (1 - clamp(t, 0, 1)) ** 3)); for (const e of roll.els) e.textContent = rub(v); }
for (let i = waits.length - 1; i >= 0; i--) if (waits[i].at <= T) waits.splice(i, 1)[0].ok(); draw();
}
const row = (i, [, name, sum, cat], fresh) => { const li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span"); b.textContent = name; s.textContent = rub(sum); li.append(b); if (i) { const em = document.createElement("em"); em.textContent = cat; li.append(em); } li.append(s); if (fresh) li.className = "fresh"; lists[i].prepend(li); while (lists[i].children.length > (i ? 4 : 3)) lists[i].lastElementChild.remove(); };
const hit = (e, c) => { e.classList.remove("push", "gulp"); void e.offsetWidth; e.classList.add(c); }, left = [START, START], turn = (i, v) => { Object.assign(roll, { els: [lefts[i]], from: left[i], to: v, at: T }); left[i] = v; };
async function play() {
for (;;) {
for (const a of ACTS) {
const [i, name, sum] = a, to = 1 - i, text = `${name} ${sum}`; ins[i].parentElement.classList.add("on"); for (let k = 1; k <= text.length; k++) { ins[i].textContent = text.slice(0, k); await wait(.075); } await wait(.35);
ins[i].nextElementSibling.classList.add("tap"); await wait(.16); ins[i].nextElementSibling.classList.remove("tap"); ins[i].textContent = ""; ins[i].parentElement.classList.remove("on"); row(i, a, true); turn(i, left[i] - sum); hit(ends[i], "push"); await wait(.25);
coin = { dir: i, sum, at: T, long: tall ? 1.9 : 2.3, p: 0 }; await wait(coin.long); coin = null; hit(ends[to], "gulp"); row(to, a, true); turn(to, left[to] - sum); await wait(1.5);
}
await wait(1.6); box.classList.add("dim"); await wait(.4); lists.forEach((l, i) => { l.innerHTML = first[i]; lefts[i].textContent = rub(START); left[i] = START; }); box.classList.remove("dim"); await wait(.6);
}
}
const wake = () => { if (on && !raf && !document.hidden && !still.matches) { last = performance.now(); raf = requestAnimationFrame(step); } };
new ResizeObserver(() => { measure(); if (!raf) draw(); }).observe(box); measure();
if (still.matches) { for (const a of ACTS.slice(0, 2)) { row(0, a); row(1, a); } coin = { dir: 0, sum: 250, p: .5 }; lefts.forEach(e => (e.textContent = rub(START - 730))); } else play();
document.fonts?.ready.then(() => { measure(); draw(); }); new IntersectionObserver(l => { on = l.at(-1).isIntersecting; wake(); }, { threshold: .12 }).observe(box); document.addEventListener("visibilitychange", wake);
