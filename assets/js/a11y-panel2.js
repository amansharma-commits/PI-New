/* Accessibility panel, launch set (used by a11y-demo.html).
   Sections: Quick Access (light, dark, high contrast, highlight links), Text & Display (size, line spacing),
   Motion (pause animations). Changes apply at once and are saved on this device;
   "Save preferences" confirms and closes the panel.
   Header buttons: [data-a11y="minus|reset|plus"] change the text size, [data-a11y-open] opens the panel.
   To add a setting: 1) add a default, 2) add a control in the markup below, 3) add a CSS rule for its class. */
(() => {
  "use strict";
  if (window.__piPanel2) { window.__piPanel2.bind(); return; }

  const root = document.documentElement;
  const KEY = "pi-a11y-demo2";
  const ZMIN = 0.9, ZMAX = 1.5, ZSTEP = 0.05;
  const DEFAULTS = { zoom: 1, mode: "light", hc: false, links: false, lh: 0, still: false };

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { saved = {}; }
  const state = {};
  Object.keys(DEFAULTS).forEach((k) => { state[k] = k in saved ? saved[k] : DEFAULTS[k]; });
  if (!("still" in saved) && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) state.still = true;
  if (state.mode !== "dark") state.mode = "light";
  if (![0, 1, 2].includes(state.lh)) state.lh = 0;
  state.zoom = Math.min(ZMAX, Math.max(ZMIN, Number(state.zoom) || 1));

  /* ---------- Icons (simple outlines) ---------- */
  const I = {
    figure: '<path fill="currentColor" stroke="none" d="M12 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm9 7h-6v13h-2v-6h-2v6H9V9H3V7h18v2z"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 1 1 4.2 2.4c-.9.6-1.5 1-1.5 2.2M12 17.2h.01"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
    pause: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    lh0: '<path d="M5 8h14M5 12h14M5 16h14"/>',
    lh1: '<path d="M5 6.5h14M5 12h14M5 17.5h14"/>',
    lh2: '<path d="M5 5h14M5 12h14M5 19h14"/>',
  };
  const ico = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

  const TILES = [
    { id: "light", label: "Light mode", icon: "sun" },
    { id: "dark", label: "Dark mode", icon: "moon" },
    { id: "hc", label: "High contrast", icon: "contrast" },
    { id: "links", label: "Highlight links", icon: "link" },
  ];

  /* ---------- Build the panel ---------- */
  const panel = document.createElement("section");
  panel.id = "pa-panel";
  panel.className = "pa";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "pa-title");
  panel.innerHTML = `
    <header class="pa-head">
      <span class="pa-badge">${ico("figure")}</span>
      <div class="pa-titles"><h2 id="pa-title">Accessibility</h2><p>Simple tools to make this site easier to read</p></div>
      <button class="pa-icon-btn" type="button" data-pa="help" aria-expanded="false" aria-controls="pa-help" aria-label="How these settings work">${ico("help")}</button>
      <button class="pa-icon-btn" type="button" data-pa="close" aria-label="Close accessibility settings">${ico("close")}</button>
    </header>
    <p class="pa-help" id="pa-help" hidden>Changes apply straight away and are kept on this device. Press Esc to close the panel.</p>
    <div class="pa-body">
      <section class="pa-sec" aria-labelledby="pa-h-quick">
        <h3 class="pa-h" id="pa-h-quick"><i>${ico("bolt")}</i>Quick Access</h3>
        <div class="pa-tiles">
          ${TILES.map((t) => `<button class="pa-tile" type="button" data-tile="${t.id}" aria-pressed="false"><span class="pa-tile-ic">${ico(t.icon)}</span><span>${t.label}</span></button>`).join("")}
        </div>
      </section>
      <section class="pa-sec" aria-labelledby="pa-h-text">
        <h3 class="pa-h" id="pa-h-text"><i>${ico("sliders")}</i>Text &amp; Display</h3>
        <div class="pa-row">
          <div class="pa-row-top">
            <label class="pa-lab" for="pa-size">Text size</label>
            <output class="pa-pct" for="pa-size" aria-hidden="true">100%</output>
          </div>
          <div class="pa-slider">
            <span class="a-s" aria-hidden="true">A</span>
            <input class="pa-range" id="pa-size" type="range" min="90" max="150" step="5" value="100" aria-valuetext="100%" />
            <span class="a-l" aria-hidden="true"><b>A</b><b>A</b><b>A</b></span>
          </div>
        </div>
        <div class="pa-row">
          <span class="pa-lab" id="pa-lh-l">Line spacing</span>
          <div class="pa-seg" role="group" aria-labelledby="pa-lh-l">
            ${["Normal", "Relaxed", "Wide"].map((n, i) => `<button type="button" data-lh="${i}" aria-pressed="false" aria-label="${n} line spacing">${ico("lh" + i)}<span class="pa-seg-t">${n}</span></button>`).join("")}
          </div>
        </div>
      </section>
      <section class="pa-sec" aria-labelledby="pa-h-motion">
        <h3 class="pa-h" id="pa-h-motion"><i>${ico("pause")}</i>Motion</h3>
        <div class="pa-cards">
          <button class="pa-card" type="button" role="switch" aria-checked="false" data-opt="still">${ico("pause")}<span class="tx">Pause animations<small>Stops the banner and other moving content</small></span><span class="tg" aria-hidden="true"></span></button>
        </div>
      </section>
    </div>
    <footer class="pa-foot">
      <button class="pa-btn" type="button" data-pa="reset">${ico("reset")}Reset all</button>
      <button class="pa-btn pa-save" type="button" data-pa="save">${ico("check")}Save preferences</button>
      <div class="pa-toast" role="status" aria-live="polite"></div>
    </footer>`;
  document.body.appendChild(panel);

  const $ = (s) => panel.querySelector(s);
  const $$ = (s) => [...panel.querySelectorAll(s)];
  const size = $("#pa-size");
  const pct = $(".pa-pct");
  const toast = $(".pa-toast");

  /* ---------- Apply the settings to the page and refresh the panel ---------- */
  const apply = () => {
    root.style.setProperty("--a11y-zoom", String(state.zoom));
    root.classList.toggle("hc", state.hc);
    root.classList.toggle("pa-dark", state.mode === "dark");
    root.classList.toggle("a11y-links", state.links);
    root.classList.toggle("a11y-still", state.still);
    root.classList.toggle("pa-lh1", state.lh === 1);
    root.classList.toggle("pa-lh2", state.lh === 2);

    const p = Math.round(state.zoom * 100);
    size.value = String(p);
    size.style.setProperty("--fill", ((p - 90) / 60) * 100 + "%");
    size.setAttribute("aria-valuetext", p + "%");
    pct.textContent = p + "%";
    const on = { hc: state.hc, dark: state.mode === "dark", light: state.mode === "light", links: state.links };
    $$("[data-tile]").forEach((b) => b.setAttribute("aria-pressed", String(!!on[b.dataset.tile])));
    $$("[data-lh]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.lh) === state.lh)));
    $$("[data-opt]").forEach((b) => b.setAttribute("aria-checked", String(!!state[b.dataset.opt])));
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage may be blocked */ }
    document.dispatchEvent(new CustomEvent("pi:a11y", { detail: { still: !!state.still } }));
  };
  const setZoom = (z) => { state.zoom = +Math.min(ZMAX, Math.max(ZMIN, Math.round(z / ZSTEP) * ZSTEP)).toFixed(2); apply(); };

  /* ---------- Open and close ---------- */
  let trigger = null;
  const syncTriggers = (o) => document.querySelectorAll("[data-a11y-open]").forEach((b) => { b.setAttribute("aria-expanded", String(o)); b.setAttribute("aria-controls", "pa-panel"); });
  const open = (from) => {
    trigger = from || trigger;
    panel.classList.add("is-open");
    syncTriggers(true);
    const first = $(".pa-tile");
    if (first) first.focus({ preventScroll: true });
  };
  const close = (returnFocus) => {
    if (!panel.classList.contains("is-open")) return;
    panel.classList.remove("is-open");
    syncTriggers(false);
    if (returnFocus !== false) {
      const t = trigger && document.body.contains(trigger) ? trigger : document.querySelector("[data-a11y-open]");
      if (t) t.focus({ preventScroll: true });
    }
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("is-open")) close(); });

  /* ---------- Controls ---------- */
  let toastTimer = 0;
  const flash = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-shown"), 2600);
  };
  panel.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el || !panel.contains(el)) return;
    if (el.dataset.tile) {
      const t = el.dataset.tile;
      if (t === "hc") state.hc = !state.hc;
      if (t === "links") state.links = !state.links;
      if (t === "dark") state.mode = state.mode === "dark" ? "light" : "dark";
      if (t === "light") state.mode = "light";
      apply();
      return;
    }
    if (el.dataset.opt) { state[el.dataset.opt] = !state[el.dataset.opt]; apply(); return; }
    if (el.dataset.lh) { state.lh = Number(el.dataset.lh); apply(); return; }
    const a = el.dataset.pa;
    if (a === "close") close();
    if (a === "help") {
      const h = $("#pa-help");
      h.hidden = !h.hidden;
      el.setAttribute("aria-expanded", String(!h.hidden));
    }
    if (a === "reset") { Object.assign(state, DEFAULTS); apply(); flash("All settings are back to the defaults."); }
    if (a === "save") { apply(); flash("Saved. Your settings will be used on your next visit."); setTimeout(() => close(), 900); }
  });
  size.addEventListener("input", () => setZoom(Number(size.value) / 100));

  /* ---------- Header buttons (bound again if the header is swapped) ---------- */
  const bind = () => {
    document.querySelectorAll("[data-a11y]").forEach((btn) => {
      if (btn.dataset.a11yBound) return;
      btn.dataset.a11yBound = "1";
      btn.addEventListener("click", () => {
        const a = btn.dataset.a11y;
        if (a === "plus") setZoom(state.zoom + ZSTEP * 2);
        if (a === "minus") setZoom(state.zoom - ZSTEP * 2);
        if (a === "reset") setZoom(1);
      });
    });
    document.querySelectorAll("[data-a11y-open]").forEach((btn) => {
      btn.setAttribute("aria-controls", "pa-panel");
      btn.setAttribute("aria-expanded", String(panel.classList.contains("is-open")));
      if (btn.dataset.a11yBound) return;
      btn.dataset.a11yBound = "1";
      btn.addEventListener("click", () => (panel.classList.contains("is-open") ? close() : open(btn)));
    });
  };

  window.__piPanel2 = { bind, open, close, state };
  bind();
  apply();
})();
