const V = "kopusha-a42e6bb3b3";
const FILES = ["/kopusha/app/", "/kopusha/app/app.css", "/kopusha/app/app.js", "/kopusha/app/core.js", "/kopusha/app/phrase.js", "/kopusha/app/start.js", "/kopusha/app/dict.js", "/kopusha/app/store.js", "/kopusha/app/sync.js", "/kopusha/app/excel.js", "/kopusha/app/xlsx.js", "/kopusha/app/tabbar.js", "/kopusha/app/icons.js", "/kopusha/app/cash.js", "/kopusha/app/calendar.js", "/kopusha/app/money.js", "/kopusha/app/days.js", "/kopusha/app/share.js", "/kopusha/app/qrmake.js", "/kopusha/app/delo.js", "/kopusha/app/deloui.js", "/kopusha/app/delodict.js", "/kopusha/app/biz.js", "/kopusha/app/lock.js", "/kopusha/app/bell.js", "/kopusha/app/pulse.js", "/kopusha/beta.js", "/kopusha/beta.css", "/kopusha/oops.js", "/kopusha/app/table.js", "/kopusha/app/pair.js", "/kopusha/app/link.js", "/kopusha/app/chek.js", "/kopusha/app/qr.js", "/kopusha/app/goods.js", "/kopusha/app/ways.js", "/kopusha/app/bank.js", "/kopusha/app/vypiska.js", "/kopusha/app/pdf.js", "/kopusha/live.js", "/kopusha/ekran.js", "/kopusha/tokens.css", "/kopusha/fonts/unbounded-900.ttf", "/kopusha/img/kopusha.webp", "/kopusha/img/grain.png", "/kopusha/icon-192.png"];
self.addEventListener("install", e => e.waitUntil((async () => {
const c = await caches.open(V), all = await Promise.all(FILES.map(async f => { const r = await fetch(f, { cache: "reload" }); if (!r.ok || r.redirected) throw new Error(f); return [f, r]; }));
await Promise.all(all.map(([f, r]) => c.put(f, r)));
if (!self.registration.active) await self.skipWaiting();
})()));
self.addEventListener("message", e => { if (e.data === "go") self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("kopusha-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
const kept = k => new Promise(ok => { const r = indexedDB.open("mozhno", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onerror = () => ok(null); r.onsuccess = () => { const q = r.result.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => { ok(q.result); r.result.close(); }; q.onerror = () => ok(null); }; });
self.addEventListener("push", e => e.waitUntil((async () => {
const all = (await kept("notes")) || {}, t = Date.now() / 1000, k = Object.keys(all).map(Number).filter(x => x < t + 300 && x > t - 18000).sort((a, b) => b - a)[0], x = all[k] || { t: "Копуша", b: "Загляни, посмотри, что по деньгам." };
await self.registration.showNotification(x.t, { body: x.b, icon: "/kopusha/icon-192.png", badge: "/kopusha/icon-192.png", tag: "kopusha", lang: "ru" });
})()));
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then(l => { const w = l.find(c => new URL(c.url).pathname.startsWith("/kopusha/app/")); return w ? w.focus() : self.clients.openWindow("/kopusha/app/"); })); });
self.addEventListener("fetch", e => {
const u = new URL(e.request.url);
if (e.request.method === "POST" && u.pathname === "/kopusha/app/" && u.origin === location.origin) return e.respondWith((async () => { let to = "fayl"; try { const d = await e.request.formData(), f = d.get("file"), file = f && f.size ? f : null, t = [d.get("title"), d.get("text")].filter(Boolean).join("\n"); if (file) to = /^image/.test(file.type) ? "foto" : /json/.test(file.type + file.name) ? "spisok" : /pdf|csv|ms-excel|^text/.test(file.type) || /\.(pdf|csv|txt|xls)$/i.test(file.name) ? "vypiska" : "fayl"; else if (t) to = "tekst"; if (file || t) await (await caches.open("fayl")).put("/kopusha/fayl", new Response(file || t, { headers: { "x-time": String(file?.lastModified || Date.now()) } })); } catch {  } return Response.redirect(`/kopusha/app/?${to}=1`, 303); })());
if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
if (!FILES.includes(u.pathname)) return;
e.respondWith(caches.open(V).then(c => c.match(u.pathname)).then(r => r || fetch(e.request).then(x => { if (x.ok && !x.redirected) { const y = x.clone(); caches.open(V).then(c => c.put(u.pathname, y)); } return x; })));
});
