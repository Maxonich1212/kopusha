self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
const u = new URL(e.request.url); if (e.request.mode !== "navigate" || u.origin !== location.origin || u.href.split("?")[0] !== self.registration.scope || !u.searchParams.has("k")) return;
e.respondWith(new Response(`<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,viewport-fit=cover"><title>Копуша</title><style>html{background:#E9EAF8}</style><script>location.replace(navigator.standalone?"app/"+location.search:"/kopusha/dostup/")</script>`, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
});
