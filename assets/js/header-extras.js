/* Header extras: the Quick Links dropdown.
   A button that opens a short list of links (click, Enter or Space; Esc closes; arrow keys move; clicking away closes). */
(() => {
  "use strict";
  const doc = document;

  /* ---------- Quick Links ---------- */
  const menus = [...doc.querySelectorAll(".hdr-ql")].map((root) => ({
    root,
    btn: root.querySelector(".hdr-ql-btn"),
    list: root.querySelector(".hdr-ql-menu"),
  })).filter((m) => m.btn && m.list);

  const items = (m) => [...m.list.querySelectorAll("a")];
  const isOpen = (m) => m.btn.getAttribute("aria-expanded") === "true";
  const setOpen = (m, open, focusBtn) => {
    m.btn.setAttribute("aria-expanded", String(open));
    m.list.hidden = !open;
    if (!open && focusBtn) m.btn.focus({ preventScroll: true });
  };
  const closeAll = (except) => menus.forEach((m) => { if (m !== except && isOpen(m)) setOpen(m, false); });

  menus.forEach((m) => {
    m.btn.addEventListener("click", () => { closeAll(m); setOpen(m, !isOpen(m)); });
    m.btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); closeAll(m); setOpen(m, true); const a = items(m)[0]; if (a) a.focus(); }
    });
    m.list.addEventListener("keydown", (e) => {
      const a = items(m), i = a.indexOf(doc.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); a[(i + 1) % a.length].focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); a[(i - 1 + a.length) % a.length].focus(); }
      else if (e.key === "Home") { e.preventDefault(); a[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); a[a.length - 1].focus(); }
      else if (e.key === "Tab" && !e.shiftKey && i === a.length - 1) setOpen(m, false);
    });
    m.list.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(m, false); });
  });
  doc.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const m = menus.find(isOpen);
    if (m) { e.stopPropagation(); setOpen(m, false, true); }
  }, true);
  doc.addEventListener("click", (e) => { if (!e.target.closest(".hdr-ql")) closeAll(); });
  doc.addEventListener("focusin", (e) => { if (!e.target.closest(".hdr-ql")) closeAll(); });
  // A dropdown never stays open while the page scrolls away from it
  window.addEventListener("scroll", () => closeAll(), { passive: true });
})();
