/* Accessibility panel, in the spirit of the Guidelines for Indian Government Websites (GIGW).
   - Text size, three colour themes, link and heading highlight, reading guide, large cursor,
     line and letter spacing, pause animations, and read aloud (the browser's own voices).
   - Header buttons: [data-a11y="minus|reset|plus"] change the text size, [data-a11y-open] opens the panel.
   - Settings are remembered between visits (localStorage "pi-a11y").
   The script can be started more than once (the header demo swaps the header); it then only re-binds the buttons. */
(() => {
  "use strict";
  if (window.__piA11y) { window.__piA11y.bind(); return; }

  const root = document.documentElement;
  const KEY = "pi-a11y";
  const ZOOM_MIN = 0.9, ZOOM_MAX = 1.5;
  const DEFAULTS = { zoom: 1, theme: "default", links: false, headings: false, guide: false, cursor: false, lines: false, letters: false, still: false };

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { saved = {}; }
  if (saved.hc === true && !saved.theme) saved.theme = "hc"; // an earlier version stored a high-contrast flag
  delete saved.hc;
  const state = Object.assign({}, DEFAULTS, saved);
  if (!("still" in saved) && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) state.still = true;
  if (!["default", "hc", "dark"].includes(state.theme)) state.theme = "default";
  state.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number(state.zoom) || 1));

  const SWITCHES = [
    { key: "links", cls: "a11y-links", label: "Highlight links", hint: "Underline and outline every link" },
    { key: "headings", cls: "a11y-heads", label: "Highlight headings", hint: "Mark each heading" },
    { key: "guide", label: "Reading guide", hint: "A band follows the pointer or focus" },
    { key: "cursor", cls: "a11y-cursor", label: "Large cursor", hint: "A bigger mouse pointer" },
    { key: "lines", cls: "a11y-lines", label: "More line spacing", hint: "Easier to follow long paragraphs" },
    { key: "letters", cls: "a11y-letters", label: "More letter spacing", hint: "Wider gaps between letters and words" },
    { key: "still", cls: "a11y-still", label: "Pause animations", hint: "Stops the banner and moving content" },
  ];
  const THEMES = [
    { key: "default", label: "Default", sw: "sw-default" },
    { key: "hc", label: "High contrast", sw: "sw-hc" },
    { key: "dark", label: "Dark", sw: "sw-dark" },
  ];

  /* ---------- Build the panel and the reading guide ---------- */
  const drawer = document.createElement("aside");
  drawer.id = "a11y-drawer";
  drawer.className = "a11y-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-labelledby", "a11y-title");
  drawer.innerHTML = `
    <div class="a11y-head">
      <h2 id="a11y-title">Accessibility settings</h2>
      <button class="a11y-close" type="button" aria-label="Close accessibility settings">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
    <div class="a11y-body">
      <section class="a11y-sec" aria-labelledby="a11y-h-size">
        <h3 id="a11y-h-size">Text size</h3>
        <div class="a11y-size">
          <button type="button" data-act="minus" aria-label="Decrease text size">A&minus;</button>
          <output class="a11y-size-val" aria-live="polite">100%</output>
          <button type="button" data-act="plus" aria-label="Increase text size">A+</button>
        </div>
      </section>
      <section class="a11y-sec" aria-labelledby="a11y-h-theme">
        <h3 id="a11y-h-theme">Colour and contrast</h3>
        <div class="a11y-themes" role="radiogroup" aria-labelledby="a11y-h-theme">
          ${THEMES.map((t) => `<button class="a11y-theme" type="button" role="radio" aria-checked="false" data-theme="${t.key}"><i class="${t.sw}">Aa</i>${t.label}</button>`).join("")}
        </div>
      </section>
      <section class="a11y-sec" aria-labelledby="a11y-h-read">
        <h3 id="a11y-h-read">Reading and navigation</h3>
        <ul class="a11y-switches">
          ${SWITCHES.map((s) => `<li><button class="a11y-switch" type="button" role="switch" aria-checked="false" data-opt="${s.key}"><span>${s.label}<small>${s.hint}</small></span><span class="tg" aria-hidden="true"></span></button></li>`).join("")}
        </ul>
      </section>
      <section class="a11y-sec" aria-labelledby="a11y-h-voice">
        <h3 id="a11y-h-voice">Read aloud</h3>
        <div class="a11y-read">
          <button type="button" data-act="read-sel">Read selected text</button>
          <button type="button" data-act="read-page">Read this page</button>
          <button type="button" data-act="stop">Stop reading</button>
        </div>
        <p class="a11y-status" role="status" aria-live="polite"></p>
      </section>
    </div>
    <div class="a11y-foot">
      <button class="a11y-reset" type="button" data-act="reset-all">Reset all settings</button>
      <a href="accessibility.html">Accessibility statement</a>
    </div>`;
  document.body.appendChild(drawer);

  const guide = document.createElement("div");
  guide.className = "a11y-guide";
  guide.hidden = true;
  guide.setAttribute("aria-hidden", "true");
  document.body.appendChild(guide);

  const $ = (sel) => drawer.querySelector(sel);
  const sizeVal = $(".a11y-size-val");
  const status = $(".a11y-status");

  /* ---------- Apply the saved settings to the page and the panel ---------- */
  const apply = () => {
    root.style.setProperty("--a11y-zoom", String(state.zoom));
    root.classList.toggle("hc", state.theme === "hc");
    root.classList.toggle("a11y-dark", state.theme === "dark");
    SWITCHES.forEach((s) => { if (s.cls) root.classList.toggle(s.cls, !!state[s.key]); });
    guide.hidden = !state.guide;

    sizeVal.textContent = Math.round(state.zoom * 100) + "%";
    $('[data-act="minus"]').disabled = state.zoom <= ZOOM_MIN + 0.001;
    $('[data-act="plus"]').disabled = state.zoom >= ZOOM_MAX - 0.001;
    drawer.querySelectorAll("[data-theme]").forEach((b) => {
      const on = b.dataset.theme === state.theme;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    drawer.querySelectorAll("[data-opt]").forEach((b) => b.setAttribute("aria-checked", String(!!state[b.dataset.opt])));
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage may be blocked */ }
    document.dispatchEvent(new CustomEvent("pi:a11y", { detail: { still: !!state.still } }));
  };

  const setZoom = (z) => { state.zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, +z.toFixed(1))); apply(); };

  /* ---------- Open and close ---------- */
  let trigger = null;
  const syncTriggers = (open) => document.querySelectorAll("[data-a11y-open]").forEach((b) => b.setAttribute("aria-expanded", String(open)));
  const open = (from) => {
    trigger = from || trigger;
    drawer.classList.add("is-open");
    syncTriggers(true);
    const first = drawer.querySelector('[data-act="plus"]');
    if (first) first.focus({ preventScroll: true });
  };
  const close = (returnFocus) => {
    if (!drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    syncTriggers(false);
    stopReading();
    if (returnFocus !== false) {
      const t = trigger && document.body.contains(trigger) ? trigger : document.querySelector("[data-a11y-open]");
      if (t) t.focus({ preventScroll: true });
    }
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.classList.contains("is-open")) close(); });
  $(".a11y-close").addEventListener("click", () => close());

  /* ---------- Controls inside the panel ---------- */
  drawer.addEventListener("click", (e) => {
    const el = e.target.closest("button");
    if (!el || !drawer.contains(el)) return;
    if (el.dataset.theme) { state.theme = el.dataset.theme; apply(); return; }
    if (el.dataset.opt) { state[el.dataset.opt] = !state[el.dataset.opt]; apply(); return; }
    const act = el.dataset.act;
    if (act === "plus") setZoom(state.zoom + 0.1);
    if (act === "minus") setZoom(state.zoom - 0.1);
    if (act === "reset-all") { Object.assign(state, DEFAULTS); apply(); stopReading(); say("All settings are back to the defaults."); }
    if (act === "read-sel") readSelection();
    if (act === "read-page") readPage();
    if (act === "stop") { stopReading(); say("Stopped."); }
  });
  // Arrow keys move between the colour themes, as a radio group should
  $(".a11y-themes").addEventListener("keydown", (e) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const i = THEMES.findIndex((t) => t.key === state.theme);
    state.theme = THEMES[(i + keys[e.key] + THEMES.length) % THEMES.length].key;
    apply();
    drawer.querySelector(`[data-theme="${state.theme}"]`).focus();
  });

  /* ---------- Reading guide follows the pointer, and keyboard focus ---------- */
  const moveGuide = (y) => { if (state.guide) guide.style.top = Math.max(0, y - 24) + "px"; };
  document.addEventListener("mousemove", (e) => moveGuide(e.clientY), { passive: true });
  document.addEventListener("touchmove", (e) => { if (e.touches[0]) moveGuide(e.touches[0].clientY); }, { passive: true });
  document.addEventListener("focusin", (e) => {
    if (!state.guide || !e.target.getBoundingClientRect || drawer.contains(e.target)) return;
    const r = e.target.getBoundingClientRect();
    moveGuide(r.top + r.height / 2);
  });

  /* ---------- Read aloud (the browser's own speech voices; nothing is sent anywhere) ---------- */
  const synth = window.speechSynthesis;
  let readToken = 0;
  const say = (msg) => { status.textContent = msg; };
  const pageLang = () => (/(?:^|;\s*)googtrans=\/en\/hi/.test(document.cookie) ? "hi-IN" : "en-IN");
  const pickVoice = (lang) => {
    const voices = synth.getVoices();
    const want = lang.toLowerCase();
    return voices.find((v) => v.lang.toLowerCase().replace("_", "-") === want) || voices.find((v) => v.lang.toLowerCase().startsWith(want.slice(0, 2)));
  };
  const chunks = (text) => {
    const parts = text.replace(/\s+/g, " ").trim().split(/(?<=[.!?\u0964])\s+/);
    const out = [];
    let cur = "";
    parts.forEach((p) => {
      if ((cur + " " + p).length > 220 && cur) { out.push(cur); cur = p; } else cur = cur ? cur + " " + p : p;
    });
    if (cur) out.push(cur);
    return out;
  };
  function stopReading() {
    readToken++;
    if (synth) synth.cancel();
  }
  const speak = (text, label) => {
    if (!synth) { say("Read aloud is not available in this browser."); return; }
    if (!text.trim()) { say("There is no text to read."); return; }
    stopReading();
    const lang = pageLang();
    const go = () => {
      const voice = pickVoice(lang);
      if (!voice) { say(lang === "hi-IN" ? "No Hindi voice was found on this device." : "No English voice was found on this device."); return; }
      const my = ++readToken;
      const list = chunks(text);
      say("Reading " + label + "…");
      const next = (i) => {
        if (my !== readToken) return;
        if (i >= list.length) { say("Finished reading."); return; }
        const u = new SpeechSynthesisUtterance(list[i]);
        u.voice = voice;
        u.lang = voice.lang;
        u.onend = () => next(i + 1);
        u.onerror = () => { if (my === readToken) say("Reading stopped."); };
        synth.speak(u);
      };
      next(0);
    };
    if (synth.getVoices().length) go();
    else { synth.onvoiceschanged = () => { synth.onvoiceschanged = null; go(); }; setTimeout(() => { if (!synth.getVoices().length) say("No voices were found on this device."); }, 1500); }
  };
  const readSelection = () => {
    const t = String(window.getSelection ? window.getSelection() : "").trim();
    if (!t) { say("Select some text on the page first, then press this button."); return; }
    speak(t, "the selected text");
  };
  const readPage = () => {
    const main = document.getElementById("main") || document.body;
    speak(main.innerText || "", "this page");
  };
  if (!synth) drawer.querySelectorAll('[data-act^="read"], [data-act="stop"]').forEach((b) => { b.disabled = true; });
  window.addEventListener("pagehide", () => { if (synth) synth.cancel(); });

  /* ---------- Header buttons (bound again if the header is swapped) ---------- */
  const bind = () => {
    document.querySelectorAll("[data-a11y]").forEach((btn) => {
      if (btn.dataset.a11yBound) return;
      btn.dataset.a11yBound = "1";
      btn.addEventListener("click", () => {
        const a = btn.dataset.a11y;
        if (a === "plus") setZoom(state.zoom + 0.1);
        if (a === "minus") setZoom(state.zoom - 0.1);
        if (a === "reset") setZoom(1);
      });
    });
    document.querySelectorAll("[data-a11y-open]").forEach((btn) => {
      btn.setAttribute("aria-expanded", String(drawer.classList.contains("is-open")));
      if (btn.dataset.a11yBound) return;
      btn.dataset.a11yBound = "1";
      btn.addEventListener("click", () => (drawer.classList.contains("is-open") ? close() : open(btn)));
    });
  };

  window.__piA11y = { bind, open, close, state };
  bind();
  apply();
})();
