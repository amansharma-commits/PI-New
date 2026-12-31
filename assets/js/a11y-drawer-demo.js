/* Accessibility drawer demos: switches between the two designs (?d=1 or ?d=2, or press 1 / 2).
   Runs after a11y-panel2.js, which builds the panel itself; this file adds the backdrop, the edge tab,
   the switcher, and keeps keyboard focus inside the drawer in Demo 1. */
(() => {
  "use strict";
  const root = document.documentElement;
  const panelApi = window.__piPanel2;
  const panel = document.getElementById("pa-panel");
  if (!panelApi || !panel) return;

  const NOTES = {
    1: "<b>Demo 1 · Header icon + side drawer.</b> The round icon in the header opens a full-height drawer over a dimmed page. Focus stays inside it until you close it.",
    2: "<b>Demo 2 · Edge tab + floating panel.</b> The header stays clean. The tab on the right edge opens a panel that does not block the page, so you can watch each change apply.",
  };
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="7.6" r="1.3"/><path d="M7.3 10.2c3.1.9 6.3.9 9.4 0M12 10.5v3.3M12 13.8l-2.3 4.2M12 13.8l2.3 4.2"/></svg>';

  /* ---------- Backdrop (Demo 1), edge tab (Demo 2), switcher ---------- */
  const scrim = document.createElement("div");
  scrim.className = "demo-scrim";
  scrim.setAttribute("aria-hidden", "true");
  document.body.appendChild(scrim);

  const tab = document.createElement("button");
  tab.type = "button";
  tab.className = "demo-tab";
  tab.setAttribute("data-a11y-open", "");
  tab.setAttribute("aria-haspopup", "dialog");
  tab.setAttribute("aria-label", "Open accessibility settings");
  tab.title = "Accessibility settings";
  tab.innerHTML = ICON;
  document.body.appendChild(tab);

  const note = document.createElement("p");
  note.className = "demo-note";
  note.setAttribute("aria-live", "polite");
  document.body.appendChild(note);

  const sw = document.createElement("div");
  sw.className = "demo-switch";
  sw.setAttribute("role", "group");
  sw.setAttribute("aria-label", "Choose a demo");
  sw.innerHTML = '<button type="button" data-d="1" aria-pressed="false">Demo 1</button><button type="button" data-d="2" aria-pressed="false">Demo 2</button>';
  document.body.appendChild(sw);

  // The header icon gets a plain tooltip; its text label stays for screen readers
  document.querySelectorAll(".hdr-chip--a11y").forEach((b) => { b.title = "Accessibility settings"; });
  document.querySelectorAll(".hdr-tools").forEach((g) => g.setAttribute("aria-label", "Accessibility"));

  /* ---------- Switching ---------- */
  const show = (d, push) => {
    d = d === "2" ? "2" : "1";
    panelApi.close(false);
    root.setAttribute("data-drawer", d);
    sw.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.d === d)));
    note.innerHTML = NOTES[d];
    document.title = "Accessibility drawer · Demo " + d + " | Project Inclusion";
    if (push) {
      const u = new URL(location.href);
      u.searchParams.set("d", d);
      history.replaceState(null, "", u);
    }
    panelApi.bind();
  };
  sw.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-d]");
    if (b) show(b.dataset.d, true);
  });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && t.closest && t.closest("input, textarea, select")) return;
    if (e.key === "1" || e.key === "2") show(e.key, true);
  });

  /* ---------- Open state: backdrop, edge tab, and focus kept inside the drawer in Demo 1 ---------- */
  const sync = () => {
    const open = panel.classList.contains("is-open");
    root.classList.toggle("pa-open", open);
    tab.setAttribute("aria-expanded", String(open));
  };
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ["class"] });
  scrim.addEventListener("click", () => panelApi.close());

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !panel.classList.contains("is-open") || root.getAttribute("data-drawer") !== "1") return;
    const f = [...panel.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]")].filter((x) => x.getClientRects().length);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!panel.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  show(new URL(location.href).searchParams.get("d"), false);
})();
