const calm = matchMedia("(prefers-reduced-motion: reduce)"), PAD = 4, H = 54, R0 = 23;
const mk = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const icon = d => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); p.setAttribute("fill-rule", "evenodd"); s.append(p); return s; };
export function tabBar(nav, items, go) {
const n = items.length, keys = items.map(([k, t, d]) => { const b = mk("button", "", icon(d), mk("span", "", t)); b.type = "button"; b.dataset.k = k; return b; });
const base = mk("div", "tb-base", ...keys), color = mk("div", "tb-color", ...items.map(([, t, d]) => mk("div", "", icon(d), mk("span", "", t)))), rest = mk("i", "tb-rest"), shell = mk("i", "tb-shell", mk("i", "tb-ring"), mk("i", "tb-edge")), lens = mk("div", "tb-lens", rest, color, shell), glass = mk("i", "tb-glass", mk("i", "tb-ring"));
for (const e of [glass, lens]) e.setAttribute("aria-hidden", "true"); const bar = mk("div", "tb", glass, base, lens); nav.append(bar);
const p = { x: 0, vx: 0, to: 0, lift: 0, vl: 0, up: 0, drag: false, W: 0, slot: 0 }, g = {}; let now = 0, raf = 0, last = 0, timer = 0;
const mid = i => PAD + (i + .5) * p.slot, near = x => Math.max(0, Math.min(n - 1, Math.round((x - PAD) / Math.max(1, p.slot) - .5)));
const paint = () => {
if (!p.slot) return; const k = Math.max(0, Math.min(1.18, p.lift)), v = Math.min(1, k), sp = calm.matches ? 0 : Math.min(1, Math.abs(p.vx) / 1150), w = (p.slot + 24 * k) * (1 + sp * .28 * v), h = Math.max(H - 8, (H - 8 + 26 * k) * (1 - sp * .14 * v)), bx = p.x - w / 2, by = (H - h) / 2, m = calm.matches ? 1 : 1 + .16 * v;
lens.style.width = w.toFixed(2) + "px"; lens.style.height = h.toFixed(2) + "px"; lens.style.transform = `translate3d(${bx.toFixed(2)}px,${by.toFixed(2)}px,0)`; rest.style.opacity = Math.max(0, 1 - v * 1.9).toFixed(3); shell.style.opacity = Math.min(1, v * 1.25).toFixed(3);
color.style.width = p.W + "px"; color.style.transform = `translate3d(${(w / 2 - p.x * m).toFixed(2)}px,${(h / 2 - H / 2 * m).toFixed(2)}px,0) scale(${m.toFixed(4)})`;
const r = Math.min(h / 2, R0 + 8 * v), f = x => x.toFixed(2), R = f(r), L = f(bx + r), Q = f(bx + w - r), x1 = f(bx), x2 = f(bx + w), y1 = f(by), y2 = f(by + h), t = f(by + r), d = f(by + h - r), arc = "A " + R + " " + R + " 0 0 1 "; lens.style.borderRadius = R + "px";
base.style.clipPath = `path(evenodd, "M -120 -120 H ${p.W + 120} V ${H + 120} H -120 Z M ${L} ${y1} H ${Q} ${arc}${x2} ${t} V ${d} ${arc}${Q} ${y2} H ${L} ${arc}${x1} ${d} V ${t} ${arc}${L} ${y1} Z")`;
};
const step = t => {
const dt = Math.min(.032, Math.max(.001, (t - last) / 1000)); last = t; p.vx += ((p.to - p.x) * (p.drag ? 540 : 280) - p.vx * (p.drag ? 31 : 20.5)) * dt; p.x += p.vx * dt; const rise = p.up > p.lift; p.vl += ((p.up - p.lift) * (rise ? 420 : 280) - p.vl * (rise ? 23 : 22)) * dt; p.lift = Math.max(0, p.lift + p.vl * dt);
if (!p.drag && Math.abs(p.to - p.x) < .06 && Math.abs(p.vx) < .35 && Math.abs(p.up - p.lift) < .002 && Math.abs(p.vl) < .015) { p.x = p.to; p.vx = p.vl = 0; p.lift = p.up; raf = 0; return paint(); } paint(); raf = requestAnimationFrame(step);
};
const run = () => { if (!p.slot) return; if (calm.matches) { p.x = p.to; p.vx = p.vl = p.lift = 0; return paint(); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
const measure = () => { p.W = bar.clientWidth; const was = p.slot; p.slot = Math.max(0, p.W - PAD * 2) / n; if (!p.slot) return; p.to = mid(now); if (!was) p.x = p.to; run(); paint(); };
const commit = (i, flight) => { now = Math.max(0, Math.min(n - 1, i)); p.to = mid(now); if (flight) { p.up = 1; clearTimeout(timer); timer = setTimeout(() => { if (!p.drag) { p.up = 0; run(); } }, 210); } run(); go(items[now][0]); };
bar.addEventListener("pointerdown", e => { if (e.button) return; try { bar.setPointerCapture(e.pointerId); } catch {  } clearTimeout(timer); const x = mid(near(e.clientX - bar.getBoundingClientRect().left)); Object.assign(g, { x: e.clientX, t: performance.now(), moved: false, from: x }); p.drag = true; p.up = 1; p.to = x; run(); });
bar.addEventListener("pointermove", e => { if (!p.drag) return; const d = e.clientX - g.x; if (!g.moved) { if (Math.abs(d) <= 3) return; g.moved = true; } const a = mid(0), b = mid(n - 1), x = g.from + d; p.to = x < a ? a - 14 * (1 - Math.exp((x - a) / 42)) : x > b ? b + 14 * (1 - Math.exp((b - x) / 42)) : x; run(); });
const up = e => { if (!p.drag) return; p.drag = false; const tap = !g.moved && performance.now() - g.t < 240, i = near(g.moved ? p.to + p.vx * .03 : p.to); if (!tap) p.up = 0; if (e.type === "pointercancel") { p.up = 0; p.to = mid(now); return run(); } commit(i, tap); };
bar.addEventListener("pointerup", up); bar.addEventListener("pointercancel", up); bar.addEventListener("contextmenu", e => e.preventDefault());
base.addEventListener("click", e => { const i = keys.indexOf(e.target.closest("button")); if (i >= 0 && !e.detail) commit(i, true); });
base.addEventListener("keydown", e => { const i = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1 + n, ArrowUp: now - 1 + n, Home: 0, End: n - 1 }[e.key]; if (i === undefined) return; e.preventDefault(); commit(i % n, true); keys[now].focus(); });
new ResizeObserver(measure).observe(bar);
return { set(k) { const i = items.findIndex(x => x[0] === k); keys.forEach((b, j) => { b.className = i === j ? "on" : ""; i === j ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); }); if (i === now && p.slot) return; now = i; if (p.slot) { p.to = mid(i); run(); } } };
}
export function sideMenu(nav, groups, go, pic) {
const all = groups.flat(), pill = mk("i", "pill"), keys = all.map(([k, t, i]) => { const b = mk("button", "", pic(i), mk("span", "", t)); b.type = "button"; b.dataset.k = k; b.onclick = () => go(k); return b; }), box = mk("div", "sm", pill, ...groups.map(g => mk("div", "grp", ...g.map(x => keys[all.indexOf(x)])))); let now = 0; nav.append(box);
const place = () => { const b = keys[now]; if (!b?.offsetHeight) return; if (!pill.style.height) { pill.style.transition = "none"; setTimeout(() => (pill.style.transition = ""), 60); } pill.style.height = b.offsetHeight + "px"; pill.style.transform = `translateY(${b.offsetTop}px)`; };
box.addEventListener("keydown", e => { const n = keys.length, i = { ArrowDown: now + 1, ArrowUp: now - 1 + n, Home: 0, End: n - 1 }[e.key]; if (i === undefined) return; e.preventDefault(); go(all[i % n][0]); keys[now].focus(); }); new ResizeObserver(place).observe(box);
return { set(k) { now = Math.max(0, all.findIndex(x => x[0] === k)); keys.forEach((b, j) => { b.className = j === now ? "on" : ""; j === now ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"); }); place(); } };
}
