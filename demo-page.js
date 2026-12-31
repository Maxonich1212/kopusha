import { $, el } from "/kopusha/shared.js"; const f = $("#demo"), small = matchMedia("(max-width: 760px)"), out = el("button", { class: "shut2", type: "button", onclick: () => history.back() }, "Закрыть пример"); document.body.append(out);
const full = on => { document.body.classList.toggle("full", on); if (on) { f.focus(); history.pushState({ full: 1 }, ""); } }; $("#full").onclick = () => full(true); addEventListener("popstate", () => full(false));
$("#again").onclick = () => { f.contentWindow.location.reload(); };
addEventListener("message", e => { if (e.origin !== location.origin || e.source !== f.contentWindow || e.data !== "kupit") return; document.body.classList.remove("full"); document.querySelector('[data-buy="phone"]')?.click(); });
