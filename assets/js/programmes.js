/* Our Programmes: tab list + one large panel (ARIA tabs pattern).
   Without JavaScript all three panels simply stack and the tab list stays hidden. */
(function () {
  "use strict";
  var root = document.querySelector("[data-prog-tabs]");
  if (!root) return;
  var tablist = root.querySelector('[role="tablist"]');
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
  if (!tabs.length || panels.some(function (p) { return !p; })) return;

  function centreTab(tab) {
    /* only when the list scrolls sideways (phones): bring the chosen tab to the middle without moving the page */
    if (tablist.scrollWidth > tablist.clientWidth + 1) {
      tablist.scrollTo({ left: tab.offsetLeft - (tablist.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
    }
  }
  function select(i, focus) {
    tabs.forEach(function (t, j) {
      var on = i === j;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
    });
    if (focus) tabs[i].focus();
    centreTab(tabs[i]);
  }

  root.classList.add("is-ready");
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(i, false); });
    tab.addEventListener("keydown", function (e) {
      var k = e.key, n = tabs.length, next = -1;
      if (k === "ArrowDown" || k === "ArrowRight") next = (i + 1) % n;
      else if (k === "ArrowUp" || k === "ArrowLeft") next = (i - 1 + n) % n;
      else if (k === "Home") next = 0;
      else if (k === "End") next = n - 1;
      if (next < 0) return;
      e.preventDefault();
      select(next, true);
    });
  });
  /* The panel changes on click, tap or arrow keys only; hovering just highlights the card (CSS). */
  select(0, false);
})();
