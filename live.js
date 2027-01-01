export const still = matchMedia("(prefers-reduced-motion: reduce)");
const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }, wait = t => new Promise(r => setTimeout(r, t));
const crew = new Set(), P = { x: innerWidth * .5, y: innerHeight * .3, at: 0 }; let run = 0, wired = false;
const see = new IntersectionObserver(list => { for (const e of list) { const k = e.target.kop; if (k) { k.on = e.isIntersecting; if (k.on) go(); } } });
function step() {
let moving = false; for (const k of crew) {
if (!k.el.isConnected) { crew.delete(k); see.unobserve(k.el); continue; } if (!k.on) continue; k.box ||= k.el.getBoundingClientRect(); const b = k.box, w = b.width || 1, dx = P.x - (b.left + w / 2), dy = P.y - (b.top + b.height * .47), d = Math.hypot(dx, dy) || 1, pull = Math.min(1, d / (w * .9));
const tx = k.look ? k.look[0] : dx / d * pull, ty = k.look ? k.look[1] : dy / d * pull; k.x += (tx - k.x) * .16; k.y += (ty - k.y) * .16; const lid = Math.max(.12, Math.min(.72, (k.sleepy ?? .44) + k.y * .2)); k.lid += (lid - k.lid) * .16;
k.el.style.setProperty("--x", k.x.toFixed(3)); k.el.style.setProperty("--y", k.y.toFixed(3)); k.el.style.setProperty("--lid", k.lid.toFixed(3)); if (Math.abs(tx - k.x) + Math.abs(ty - k.y) > .01) moving = true;
} run = moving ? requestAnimationFrame(step) : 0;
}
const go = () => { if (!run) run = requestAnimationFrame(step); };
function wire() {
if (wired) return; wired = true; const to = e => { P.x = e.clientX; P.y = e.clientY; P.at = Date.now(); go(); }; addEventListener("pointermove", to, { passive: true }); addEventListener("pointerdown", to, { passive: true }); addEventListener("touchmove", e => to(e.touches[0]), { passive: true });
let y0 = scrollY; addEventListener("scroll", () => { const d = scrollY - y0; y0 = scrollY; for (const k of crew) k.box = null; if (Date.now() - P.at > 900 && Math.abs(d) > 2) { P.y = d > 0 ? innerHeight * 1.4 : -innerHeight * .4; P.x = innerWidth * .5; } go(); }, { passive: true }); addEventListener("resize", () => { for (const k of crew) k.box = null; go(); });
const blink = async () => { if (!document.hidden && !still.matches) for (const k of crew) if (k.on) { k.el.classList.add("blink"); wait(130).then(() => k.el.classList.remove("blink")); } setTimeout(blink, Math.random() < .18 ? 260 : 2200 + Math.random() * 3800); }; setTimeout(blink, 1800);
}
export function kopusha(el, { sleepy } = {}) {
el ||= mk("span", "kop"); if (!el.firstElementChild) el.innerHTML = '<img src="/kopusha/img/kopusha.webp" alt="" width="520" height="440"><i class="eye"><b></b><u></u></i><i class="eye"><b></b><u></u></i>'; el.setAttribute("aria-hidden", "true");
const k = { el, x: 0, y: .2, lid: .46, on: true, sleepy }; el.kop = k; crew.add(k); see.observe(el); wire(); go();
return { el, look: v => { k.look = v; k.box = null; go(); }, mood: v => { k.sleepy = v; go(); }, wake: () => { crew.add(k); see.observe(el); k.on = true; k.box = null; go(); }, hop: () => { if (still.matches) return; el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); } };
}
const RING = (x, y, t) => 1 - Math.min(1, Math.abs(Math.hypot(x, y) - (t * 5.2) % 5.2) * .95), COMET = (x, y, t) => { const r = Math.hypot(x, y); if (Math.abs(r - 2.7) > .75) return .06; let a = (t * 6 - Math.atan2(y, x)) % 6.283; if (a < 0) a += 6.283; return Math.max(.06, 1 - a / 3.6); }, WAVE = (x, y, t) => .5 + .5 * Math.sin((x + y) * .85 - t * 7), HEART = (x, y, t) => (Math.hypot(x, y) < 1.2 + 1.7 * (.5 + .5 * Math.sin(t * 6)) ? 1 : .1), ART = [RING, COMET, WAVE, HEART];
export function think(text) {
const el = mk("span", "think"), c = mk("canvas"), s = mk("span"); s.textContent = text; el.setAttribute("role", "status"); el.append(c, s); const x = c.getContext("2d"), k = 3; c.width = c.height = 26 * k; const t0 = performance.now(); let last = 0, seen = false;
const draw = n => { if (el.isConnected) seen = true; else if (seen || n - t0 > 4000) return; if (n - last > 40) { last = n; const t = still.matches ? .5 : Math.max(0, n - t0) / 1000, i = Math.floor(t / 1.9), f = Math.min(1, (t / 1.9 - i) * 5), A = ART[i % 4], B = ART[(i + 3) % 4]; x.clearRect(0, 0, 78, 78); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const v = Math.max(.07, A(a, b, t) * f + B(a, b, t) * (1 - f)); x.fillStyle = `rgba(247,211,46,${v.toFixed(2)})`; x.beginPath(); x.arc((13 + a * 3.6) * k, (13 + b * 3.6) * k, (.7 + .75 * v) * k, 0, 7); x.fill(); } } if (!still.matches) requestAnimationFrame(draw); }; requestAnimationFrame(draw); return el;
}
const dot = (x, y = 10.4) => `<ellipse class="e" cx="${x}" cy="${y}" rx="1.15" ry="1.6"/>`, arc = d => `<path class="m" d="${d}"/>`, ring = (part = 1, dash = "") => `<circle class="r${part < 1 ? " t" : ""}" cx="12" cy="12" r="10"${dash}/>${part < 1 ? `<circle class="r" cx="12" cy="12" r="10" stroke-dasharray="${62.8 * part} 63" transform="rotate(-90 12 12)" stroke-linecap="round"/>` : ""}`, full = '<circle class="f" cx="12" cy="12" r="11"/>', shut = arc("M7.2 10.4q1.4 1.3 2.8 0M14 10.4q1.4 1.3 2.8 0"), glad = arc("M7.2 11q1.4-1.7 2.8 0M14 11q1.4-1.7 2.8 0"), smile = arc("M9.4 14.6q2.6 2.3 5.2 0"), heart = x => `<path class="e" d="M${x} 13.1c-3.2-2.3-2-4.4-.9-4.4.6 0 .9.6.9.6s.3-.6.9-.6c1.1 0 2.3 2.1-.9 4.4z"/>`;
export const FACES = { draft: ring(1, ' stroke-dasharray="4 3.85"') + shut + arc("M10.4 15h3.2"), todo: ring() + dot(9) + dot(15) + smile, half: ring(.5) + dot(9) + dot(15) + smile, look: ring(.75) + dot(9) + dot(15, 9.4) + arc("M10 15.4l4-1.2"), done: full + glad + smile, love: full + heart(8.7) + heart(15.3) + arc("M9.6 15.2q2.4 2.1 4.8 0"), wait: ring() + dot(9) + dot(15) + arc("M10.2 15h3.6"), "bad-c": ring() + dot(9) + dot(15) + arc("M9.6 16q2.4-2.2 4.8 0") };
export const face = kind => `<svg class="face" viewBox="0 0 24 24" aria-hidden="true">${FACES[kind] || FACES.todo}</svg>`;
export function chip(kind, text) { const e = mk("span", "chipf " + kind, face(kind)); e.append(text); return e; }
const CONF = ["#5A4FDB", "#2A9857", "#E8552F", "#F7D32E", "#E6A2BE", "#C62B72"];
export function hold(d) {
if (d.held) return d; d.held = true; let x = 0, y = 0, way = 0;
const room = (t, dx, dy) => { const up = Math.abs(dy) >= Math.abs(dx); for (let n = t.nodeType === 1 ? t : t.parentElement; n; n = n === d ? null : n.parentElement) { const s = getComputedStyle(n); if (up ? /auto|scroll/.test(s.overflowY) && (dy > 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1) : /auto|scroll/.test(s.overflowX) && (dx > 0 ? n.scrollLeft > 0 : n.scrollLeft + n.clientWidth < n.scrollWidth - 1)) return true; } return false; };
const out = e => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; }, v = globalThis.visualViewport;
d.addEventListener("touchstart", e => { way = 0; x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
d.addEventListener("touchmove", e => {
if (e.touches.length > 1 || v && (v.scale > 1.05 || v.height < document.documentElement.clientHeight - 90)) return; const p = e.touches[0], dx = p.clientX - x, dy = p.clientY - y; if (!way) { if (!dx && !dy) return; way = !out(p) && (e.target.matches?.("input, textarea") && Math.abs(dx) > Math.abs(dy) || room(e.target, dx, dy)) ? 1 : -1; } if (way < 0 && e.cancelable) e.preventDefault();
}, { passive: false });
d.addEventListener("wheel", e => { if (!e.ctrlKey && (out(e) || !room(e.target, -e.deltaX, -e.deltaY))) e.preventDefault(); }, { passive: false }); return d;
}
export function confetti(at, n = 18) { if (still.matches || !at) return; const b = at.getBoundingClientRect(); for (let i = 0; i < n; i++) { const e = mk("i"), a = -Math.PI * (.12 + .76 * Math.random()), d = 40 + Math.random() * 70; Object.assign(e.style, { position: "fixed", zIndex: 99, pointerEvents: "none", left: b.left + b.width / 2 + "px", top: b.top + b.height / 2 + "px", width: i % 3 ? "5px" : "10px", height: "5px", borderRadius: "3px", background: CONF[i % 6] }); (at.closest("dialog") || document.body).append(e); e.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${Math.random() * 400}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * d * 1.25}px,${Math.sin(a) * d + 90}px) rotate(${Math.random() * 700}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.15,.7,.4,1)" }).onfinish = () => e.remove(); } }
const LAT = { А: "A", В: "B", Е: "E", К: "K", М: "M", Н: "H", Р: "P", О: "O", С: "C", Т: "T", У: "Y", Х: "X" };
export const tidyCode = s => String(s || "").toUpperCase().replace(/[А-ЯЁ]/g, c => LAT[c] || "").replace(/[^0-9A-Z]/g, "").slice(0, 8);
export function codeCells(input, check, { n: N = 8, gap = 4, yes = "ОТКРЫТО", no = "ОШИБКА", tidy = tidyCode } = {}) {
const ABC = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789!@$%^&*", any = () => ABC[Math.random() * ABC.length | 0], box = mk("div", "cells"), I = Array.from({ length: N }, (_, i) => mk("i", gap && i === gap ? "gap" : "")); for (const c of I) c.setAttribute("aria-hidden", "true"); input.replaceWith(box); box.append(...I, input); let busy = false, wrong = false, held = "", next = "", was = "", done, fail;
const put = (c, ch, how = "", late = 0) => { const old = c.querySelector("b:not(.out)"); if (how === "mix" && old) { old.className = "out"; old.style.animationDelay = ""; setTimeout(() => old.remove(), 180); } else c.replaceChildren(); if (!ch) return; const b = mk("b", how); b.textContent = ch; if (late) b.style.animationDelay = late + "ms"; c.append(b); };
const draw = () => { const v = input.value = tidy(input.value), hot = document.activeElement === input && !busy; let k = 0; I.forEach((c, i) => { if ((v[i] || "") !== (was[i] || "")) put(c, v[i], "in", v[i] ? k++ * 45 : 0); c.classList.toggle("on", hot && i === v.length); }); was = v; return k; };
const send = async (k = 1) => {
if (busy || input.value.length < N) return; busy = true; const code = held = input.value; draw(); let bad = null, over = false; const ask = (async () => { try { await check(code); } catch (e) { bad = e; } over = true; })(), calm = still.matches;
await wait(calm ? 0 : 170 + (k - 1) * 45); box.classList.add("join"); if (!calm) { for (const c of I) put(c, any(), "mix"); await wait(130); for (let r = 0; r < 6 || !over; r++) { for (const c of I) c.lastChild.textContent = any(); await wait(50); } } await ask;
const word = bad ? no : yes, n = word.length; I.forEach((c, i) => { c.classList.toggle("off", i >= n); c.classList.toggle("last", i === n - 1); if (calm) put(c, word[i]); }); box.classList.add(bad ? "no" : "yes");
if (!calm) for (let r = 0; r < n * 2; r++) { I.forEach((c, i) => { if (i < n) c.lastChild.textContent = r >= i * 2 ? word[i] : any(); }); await wait(45); }
if (!bad) { await wait(900); return done?.(); } box.classList.add("shake"); wrong = true; next = ""; fail?.(bad); for (let r = 0; r < 26 && !next; r++) await wait(50);
for (const c of I) { put(c, "", "mix"); c.classList.remove("off", "last"); } box.className = "cells"; busy = wrong = false; was = ""; input.value = next || (bad.keep ? code : ""); if (document.activeElement !== input && !bad.keep) input.focus(); const m = draw(); if (next) send(m);
};
input.addEventListener("input", () => { if (busy) { const v = input.value; if (wrong && v.length >= held.length) next = v.startsWith(held) ? next + v.slice(held.length) : v; return void (input.value = held); } send(draw()); }); for (const e of ["focus", "blur"]) input.addEventListener(e, () => busy || draw()); input.maxLength = 24; draw();
return { box, set: v => { input.value = v; draw(); }, send: () => send(), value: () => input.value, on: (ok, bad) => { done = ok; fail = bad; } };
}
