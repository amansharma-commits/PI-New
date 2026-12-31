/* About Us: story progress line and the "Continuum Approach" tabs. Everything is readable without this script. */
(function () {
  "use strict";

  /* ---------- Continuum Approach: three tabs ---------- */
  var model = document.querySelector("[data-rings]");
  if (model) {
    var tabs = Array.prototype.slice.call(model.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var select = function (i, focus) {
      tabs.forEach(function (t, j) {
        t.setAttribute("aria-selected", i === j ? "true" : "false");
        t.tabIndex = i === j ? 0 : -1;
        panels[j].hidden = i !== j;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, k = e.key;
        var next = k === "ArrowRight" || k === "ArrowDown" ? (i + 1) % n : k === "ArrowLeft" || k === "ArrowUp" ? (i - 1 + n) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
        if (next < 0) return;
        e.preventDefault();
        select(next, true);
      });
    });
    model.classList.add("is-live");
    select(0);
  }

  /* ---------- Our Approach: larger view of the diagram ---------- */
  var ringOpen = document.querySelector(".ap-ring-open"), ringDialog = document.getElementById("ap-ring-dialog");
  if (ringOpen && ringDialog && ringDialog.showModal) {
    ringOpen.addEventListener("click", function () {
      var view = ringDialog.querySelector(".ap-dialog-view");
      if (!view.firstElementChild) view.appendChild(ringOpen.querySelector("svg").cloneNode(true));
      ringDialog.showModal();
      view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2; /* start in the middle on small screens */
      view.scrollTop = 0;
    });
    ringDialog.querySelector(".ap-dialog-close").addEventListener("click", function () { ringDialog.close(); });
    ringDialog.addEventListener("click", function (e) { if (e.target === ringDialog) ringDialog.close(); });
  }

  /* ---------- Story: the line between the chapters fills with orange as the visitor scrolls ---------- */
  var story = document.querySelector("[data-story]");
  if (story) {
    var chapters = Array.prototype.slice.call(story.querySelectorAll(".ab-chapter"));
    var busy = false;
    var draw = function () {
      busy = false;
      var line = window.innerHeight * 0.6, r = story.getBoundingClientRect();
      story.style.setProperty("--p", Math.max(0, Math.min(1, (line - r.top) / r.height)).toFixed(4));
      chapters.forEach(function (c) {
        var n = c.querySelector(".ab-num").getBoundingClientRect();
        c.classList.toggle("is-reached", n.top + n.height / 2 <= line);
      });
    };
    var ask = function () { if (!busy) { busy = true; requestAnimationFrame(draw); } };
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    draw();
  }

  /* ---------- Timeline: play once, when half of the panel (or half of a small screen) is showing ---------- */
  var journey = document.querySelector(".ab-journey");
  if (journey && "IntersectionObserver" in window) {
    journey.classList.add("is-timed");
    var steps = [];
    for (var k = 0; k <= 20; k++) steps.push(k / 20);
    var watch = new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      if (e.intersectionRatio < 0.5 && e.intersectionRect.height < window.innerHeight * 0.5) return;
      journey.classList.add("is-play");
      watch.disconnect();
    }, { threshold: steps });
    watch.observe(journey);
  }
})();
