/* How Can We Support You?: three panels, one open at a time (side by side on desktop, stacked on phones and tablets).
   A panel opens on click, tap or Enter/Space only; hovering just highlights it (CSS).
   Without JavaScript the four cards simply show all their text. */
(function () {
  "use strict";
  var grid = document.querySelector("[data-paths]");
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll(".path-card"));
  var buttons = cards.map(function (card) {
    var title = card.querySelector(".path-title");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "path-btn";
    btn.setAttribute("aria-controls", card.querySelector(".path-more").id);
    while (title.firstChild) btn.appendChild(title.firstChild);
    title.appendChild(btn);
    return btn;
  });

  function open(i) {
    grid.setAttribute("data-open", i);
    cards.forEach(function (card, j) {
      card.classList.toggle("is-open", i === j);
      buttons[j].setAttribute("aria-expanded", i === j ? "true" : "false");
    });
  }

  // Stacked layout: closing the row above pulls the tapped one up, so bring its title back if it slid under the header
  function keepInView(card) {
    if (!window.matchMedia("(max-width: 1100px)").matches) return;
    setTimeout(function () {
      var top = card.getBoundingClientRect().top;
      var still = document.documentElement.classList.contains("a11y-still") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (top < 125) window.scrollBy({ top: top - 140, behavior: still ? "auto" : "smooth" });
    }, 480);
  }

  cards.forEach(function (card, i) {
    // Closed panel: a click anywhere on it opens it. Open panel: its link covers the panel and works as a normal link.
    card.addEventListener("click", function () { if (!card.classList.contains("is-open")) { open(i); keepInView(card); } });
  });

  open(0);
  grid.classList.add("path-grid--live");
})();
