/* Page transitions (see assets/css/page-transition.css). Loaded in <head> so it is ready before first paint.
   When a link to another page of this site is clicked, the content fades out for 150ms and then the browser goes
   to that page, which eases in by itself. The next page is also fetched ahead of time when a link is hovered,
   focused or touched, so the switch is quick. Modified clicks, new-tab links, downloads and same-page links
   are left alone, and everything is skipped when animations are paused or the visitor prefers reduced motion. */
(function () {
  "use strict";
  var root = document.documentElement;
  var LEAVE_MS = 150;

  function paused() {
    try {
      var s = JSON.parse(localStorage.getItem("pi-a11y-demo2") || "{}") || {};
      if (s.still === true) return true;
      if (!("still" in s) && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    } catch (e) { /* storage may be blocked */ }
    return false;
  }
  if (paused()) root.classList.add("pi-still");
  root.classList.add("pi-fade");

  // "/about-us.html", "/about-us" and "/about-us/" are the same page; "/index.html" is "/"
  function key(path) { return path.replace(/\/index(\.html)?$/, "/").replace(/\.html$/, "").replace(/(.)\/$/, "$1"); }

  // The link's address when it leads to another page of this site, otherwise null
  function pageUrl(a) {
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return null; }
    if (u.origin !== location.origin || (u.protocol !== "http:" && u.protocol !== "https:")) return null;
    if (key(u.pathname) === key(location.pathname) && u.search === location.search) return null; // same page, or a jump link on it
    return u;
  }
  function linkOf(e) { return e.target && e.target.closest ? e.target.closest("a[href]") : null; }

  /* ---- Fetch the next page ahead of time ---- */
  var warmed = {};
  function warm(e) {
    var conn = navigator.connection;
    if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""))) return;
    var u = pageUrl(linkOf(e));
    if (!u || warmed[u.pathname + u.search]) return;
    warmed[u.pathname + u.search] = true;
    var l = document.createElement("link");
    l.rel = "prefetch";
    l.href = u.pathname + u.search;
    l.as = "document";
    document.head.appendChild(l);
  }
  document.addEventListener("pointerover", warm, { passive: true });
  document.addEventListener("focusin", warm);
  document.addEventListener("touchstart", warm, { passive: true });

  /* ---- Fade out, then go ---- */
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (root.classList.contains("pi-still") || root.classList.contains("a11y-still")) return;
    var u = pageUrl(linkOf(e));
    if (!u) return;
    e.preventDefault();
    root.classList.add("pi-leaving");
    window.setTimeout(function () { location.href = u.href; }, LEAVE_MS);
    window.setTimeout(function () { root.classList.remove("pi-leaving"); }, 3000); // never leave the page hidden
  });
  // Coming back with the Back button can restore the page as it was: make sure it is visible
  window.addEventListener("pageshow", function (e) { if (e.persisted) root.classList.remove("pi-leaving"); });
})();
