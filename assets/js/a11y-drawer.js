/* Accessibility drawer behaviour. Runs after a11y-panel2.js, which builds the panel itself.
   Scroll-responsive placement: at the top of the page the Accessibility button is in the navy utility strip; once the visitor
   scrolls down it hides and a sticky vertical tab appears on the right edge (middle of the screen). Both open the same drawer.
   Also adds the dimmed page behind the open drawer and keeps keyboard focus inside the drawer while it is open. */
(() => {
  "use strict";
  const panel = document.getElementById("pa-panel");
  const api = window.__piPanel2;
  if (!panel || !api) return;
  const root = document.documentElement;

  document.querySelectorAll(".hdr-chip--a11y").forEach((b) => { b.title = "Accessibility settings"; });

  /* ---------- Sticky tab on the right edge: always reachable, even when the header is tucked away ---------- */
  const tab = document.createElement("button");
  tab.type = "button";
  tab.className = "pa-tab";
  tab.title = "Accessibility settings";
  tab.setAttribute("aria-label", "Accessibility settings"); // icon only: the name is set here, and the label shows as a tooltip on hover and focus
  tab.setAttribute("data-a11y-open", "");
  tab.setAttribute("aria-haspopup", "dialog");
  tab.setAttribute("aria-expanded", "false");
  tab.setAttribute("aria-controls", "pa-panel");
  tab.innerHTML = '<span class="pa-tab-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm9 7h-6v13h-2v-6h-2v6H9V9H3V7h18v2z"/></svg></span><span class="pa-tab-tip" aria-hidden="true">Accessibility</span>';
  document.body.appendChild(tab);
  api.bind(); // the panel script binds every [data-a11y-open] button, including this one

  /* ---------- Scroll state: html.pa-scrolled swaps the header button for the edge tab (CSS does the transitions) ---------- */
  const SHOW_AT = 120; // same distance after which the utility strip tucks away
  const HIDE_AT = 100; // a little lower, so it does not flicker around the threshold
  let scrolled = false, ticking = false, introTimer = 0;
  // The label stays out longer (9s instead of 4.6s) until the visitor has seen it once in full or used the tab; remembered on this device
  const SEEN_KEY = "pi-a11y-tab-seen";
  let seen = false;
  try { seen = localStorage.getItem(SEEN_KEY) === "1"; } catch (e) { /* storage may be blocked */ }
  const markSeen = () => { seen = true; try { localStorage.setItem(SEEN_KEY, "1"); } catch (e) { /* storage may be blocked */ } };
  const endIntro = () => { clearTimeout(introTimer); tab.classList.remove("pa-tab--intro"); };
  tab.addEventListener("click", () => { markSeen(); endIntro(); });
  const syncScroll = () => {
    ticking = false;
    const y = window.scrollY || root.scrollTop || 0;
    if (!scrolled && y > SHOW_AT) scrolled = true;
    else if (scrolled && y <= HIDE_AT) scrolled = false;
    const wasScrolled = root.classList.contains("pa-scrolled");
    root.classList.toggle("pa-scrolled", scrolled);
    // Every time the tab appears it plays its entrance animation (CSS keyframes) and the attention cue (pulsing ring, label peeking out).
    // The movement lasts under 5 seconds and stops by itself; on a first visit only the still label stays longer. Reduced motion and Pause animations switch it off in CSS.
    if (scrolled && !wasScrolled) {
      clearTimeout(introTimer);
      tab.classList.remove("pa-tab--intro");
      void tab.offsetWidth; // restart the animations
      tab.classList.add("pa-tab--intro");
      introTimer = setTimeout(() => { if (scrolled) markSeen(); endIntro(); }, seen ? 4600 : 9000);
    }
  };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(syncScroll); } }, { passive: true });
  syncScroll();

  const visibleTrigger = () => [...document.querySelectorAll("[data-a11y-open]")].find((b) => b.getClientRects().length && getComputedStyle(b).visibility !== "hidden");

  const scrim = document.createElement("div");
  scrim.className = "pa-scrim";
  scrim.setAttribute("aria-hidden", "true");
  document.body.appendChild(scrim);
  scrim.addEventListener("click", () => api.close());

  new MutationObserver(() => {
    const open = panel.classList.contains("is-open");
    root.classList.toggle("pa-open", open);
    if (!open) {
      // If the button that opened the drawer has since been swapped out (the page was scrolled meanwhile), give focus to the one that is showing
      setTimeout(() => {
        const a = document.activeElement;
        if (a && a !== document.body && !panel.contains(a) && getComputedStyle(a).visibility !== "hidden") return;
        const t = visibleTrigger();
        if (t) t.focus({ preventScroll: true });
      }, 0);
    }
  }).observe(panel, { attributes: true, attributeFilter: ["class"] });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !panel.classList.contains("is-open")) return;
    const f = [...panel.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]")].filter((x) => x.getClientRects().length);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!panel.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
