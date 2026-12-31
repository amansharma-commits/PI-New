/* Header demo: switch between three header designs on the real Home page.
   A = Search-forward (the current header), B = Utility-first, C = Floating pill.
   Open header-demo.html, then click A / B / C, press the A, B or C key, or use ?h=a|b|c in the address. */
(() => {
  "use strict";
  const header = document.querySelector(".site-header");
  if (!header) return;

  const VARIANTS = {
    a: { name: "Search-forward", note: "Logos, a wide search box, text size and a round accessibility icon (opens a side drawer) on top. The navy bar carries the menu and Log in." },
    b: { name: "Utility-first", note: "Settings sit in a thin top strip. The menu and Log in share one white row." },
    c: { name: "Floating pill", note: "The menu is a navy pill with an orange current page. The settings sit beside it on a soft band." },
  };

  // e.target can be the document itself (no closest method), so match defensively
  const hit = (e, sel) => (e.target && e.target.closest ? e.target.closest(sel) : null);

  /* ---------- Build the markup for each variant from the header that is already on the page ---------- */
  const grab = (sel) => (header.querySelector(sel) || {}).outerHTML || "";
  const tplA = header.innerHTML; // used for A and C (C only differs in its styles)
  const items = [...header.querySelectorAll(".hdr-list > li")].map((li) => li.outerHTML).join("");
  const loginHref = (header.querySelector(".hdr-login") || {}).getAttribute?.("href") || "#";
  const logos = grab(".hdr-logos");
  const tools = grab(".hdr-tools");
  const panelTools = tools.replace('class="hdr-tools"', 'class="hdr-tools hdrb-panel-tools"');
  const toggle = grab(".hdr-toggle");
  const tplB = `
    <div class="hdr-top">
      <div class="hdr-top-inner">
        <p class="hdrb-initiative">An initiative of Sri Aurobindo Society - Rupantar</p>
        ${tools}
      </div>
    </div>
    <div class="hdrb-main">
      <div class="hdrb-main-inner">
        ${logos}
        <nav class="hdr-nav hdrb-nav" id="site-nav" aria-label="Primary">
          <ul class="hdr-list">${items}</ul>
          ${panelTools}
        </nav>
        <div class="hdrb-actions">
          <a class="hdr-login" href="${loginHref}">Log in</a>
          ${toggle}
        </div>
      </div>
    </div>`;

  /* ---------- Swap the header, then start the header and accessibility scripts again on the new markup ---------- */
  const restart = () => {
    ["assets/js/a11y-panel2.js?v=5", "assets/js/header.js?v=8"].forEach((src) => {
      const s = document.createElement("script");
      s.src = src + "&r=" + Date.now();
      s.async = false;
      s.onload = () => s.remove();
      document.body.appendChild(s);
    });
  };

  let current = "";
  const show = (v) => {
    if (!VARIANTS[v]) v = "a";
    current = v;
    if (window.__piPanel2) window.__piPanel2.close(false);
    header.setAttribute("data-hdr", v);
    // The accessibility panel is a side drawer for every header; only header A also gets the round icon
    document.documentElement.setAttribute("data-drawer", "1");
    header.innerHTML = v === "b" ? tplB : tplA;
    // The captured markup carries the "already bound" marker the accessibility script adds to its buttons; clear it so they bind again
    header.querySelectorAll("[data-a11y-bound]").forEach((el) => el.removeAttribute("data-a11y-bound"));
    header.classList.remove("is-hidden");
    // Header A: the text size buttons and the accessibility icon sit beside the search box (like the live pages);
    // the copy in the navy bar is only used in the phone and tablet menu panel
    if (v === "a") {
      header.setAttribute("data-tools", "top");
      const panel = header.querySelector(".hdr-navbar .hdr-tools");
      const login = header.querySelector(".hdr-login--top");
      if (panel && login) {
        panel.classList.add("hdr-tools--panel");
        const top = panel.cloneNode(true);
        top.classList.remove("hdr-tools--panel");
        top.classList.add("hdr-tools--top");
        login.parentNode.insertBefore(top, login);
      }
    } else {
      header.removeAttribute("data-tools");
    }
    header.querySelectorAll(".hdr-chip--a11y").forEach((b) => { b.title = "Accessibility settings"; });
    if (v === "a") header.querySelectorAll(".hdr-tools").forEach((g) => g.setAttribute("aria-label", "Accessibility"));
    restart();
    document.title = "Header demo · " + v.toUpperCase() + " " + VARIANTS[v].name;
    ui.querySelectorAll(".demo-pill").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
    note.innerHTML = "<strong>" + v.toUpperCase() + " · " + VARIANTS[v].name + ".</strong> " + VARIANTS[v].note + ' <span class="demo-hint"><kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> to switch.</span>';
    history.replaceState(null, "", "?h=" + v + location.hash);
  };

  /* ---------- Switcher ---------- */
  const ui = document.createElement("div");
  ui.className = "demo-switch";
  ui.innerHTML =
    '<div class="demo-pills" role="group" aria-label="Choose a header design">' +
    Object.entries(VARIANTS)
      .map(([k, v]) => `<button class="demo-pill" type="button" data-v="${k}" aria-pressed="false"><b>${k.toUpperCase()}</b><span>${v.name}</span></button>`)
      .join("") +
    '</div><p class="demo-note" aria-live="polite"></p>';
  document.body.appendChild(ui);
  const note = ui.querySelector(".demo-note");
  ui.addEventListener("click", (e) => {
    const b = hit(e, ".demo-pill");
    if (b && b.dataset.v !== current) show(b.dataset.v);
  });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (hit(e, "input, textarea, select, [contenteditable]")) return;
    const k = e.key.toLowerCase();
    if (VARIANTS[k] && k !== current) show(k);
  });

  /* ---------- Header A: dimmed page behind the drawer, and keyboard focus kept inside it while it is open ---------- */
  const panel = document.getElementById("pa-panel");
  if (panel) {
    const scrim = document.createElement("div");
    scrim.className = "hdrd-scrim";
    scrim.setAttribute("aria-hidden", "true");
    document.body.appendChild(scrim);
    scrim.addEventListener("click", () => window.__piPanel2 && window.__piPanel2.close());
    new MutationObserver(() => document.documentElement.classList.toggle("pa-open", panel.classList.contains("is-open"))).observe(panel, { attributes: true, attributeFilter: ["class"] });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || !panel.classList.contains("is-open") || document.documentElement.getAttribute("data-drawer") !== "1") return;
      const f = [...panel.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]")].filter((x) => x.getClientRects().length);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (!panel.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  show(new URLSearchParams(location.search).get("h") || "a");
})();
