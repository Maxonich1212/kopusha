(function () {
if (navigator.standalone) document.documentElement.className += " znachok";
if (navigator.standalone && location.pathname === "/") location.replace("/kopusha/app/" + location.search);
var n = 0, seen = {};
function off() { try { return localStorage.getItem("tiho") === "1"; } catch (e) { return false; } }
function bare(t) { t = String(t == null ? "" : t).slice(0, 600); if (/JSON/i.test(t)) t = t.split(/[,"'`\u00ab]/)[0] + " (JSON)"; return t.replace(/"[^"]*"|'[^']*'|`[^`]*`|\u00ab[^\u00bb]*\u00bb/g, function (q) { return /^.[A-Za-z_$][A-Za-z_$.-]{0,30}.$/.test(q) ? q : "..."; }).replace(/[\u0400-\u04ff]+/g, "...").replace(/\S+@\S+/g, "...").replace(/\d{2,}/g, "#").slice(0, 200); }
function send(o) { try { window.beta.oops(o); } catch (e) {} }
function tell(e, where) {
var text = bare((e && e.message) || e), at = (String((e && e.stack) || where || "").match(/[\w-]+\.m?js(\?\w+)?:\d+(:\d+)?/g) || []).slice(0, 4).join(" "), m = document.querySelector("meta[name=ver]"), k = text + at;
if (off() || n > 7 || seen[k] || !text || /Script error|ResizeObserver|Transition|AbortError|aborted|Load failed|Failed to fetch|NetworkError/i.test(text)) return; seen[k] = 1; n++; send({ text: text, at: at, page: location.pathname, ver: (m && m.content) || "" });
}
window.oops = tell;
window.addEventListener("error", function (e) { var t = e.target; if (t && t !== window && t.tagName === "SCRIPT") return tell("Script not loaded", String(t.src).split("/").pop() + ":0"); if (e.message) tell(e.error || e.message, String(e.filename || "").split("/").pop() + ":" + (e.lineno || 0) + ":" + (e.colno || 0)); }, true);
window.addEventListener("unhandledrejection", function (e) { tell(e.reason); });
})();
