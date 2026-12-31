/* Header behaviour: menu button and site search. */
(() => {
  "use strict";
  const header = document.querySelector(".site-header");
  if (!header) return;

  // If this script is started again (the header demo swaps the header), drop the old document-level listeners first
  if (window.__hdrAbort) window.__hdrAbort.abort();
  const ac = new AbortController();
  window.__hdrAbort = ac;
  const S = { signal: ac.signal };

  // Each menu label carries its own text, so the CSS can reserve the SemiBold width and the items do not shift on hover
  header.querySelectorAll(".hdr-link").forEach((a) => a.setAttribute("data-text", a.textContent.trim()));

  const navbar = document.getElementById("site-nav");
  const toggle = header.querySelector(".hdr-toggle");
  const onHome = /(^|\/)(index\.html)?$/.test(location.pathname);

  /* ---------- Menu button (phones and tablets) ---------- */
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    navbar.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  navbar.querySelectorAll(".hdr-list a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------- Search ---------- */
  const H = (u) => (onHome ? u.replace("index.html#", "#") : u);
  const INDEX = [
    ["Project Overview", "Our work and video", "index.html#overview"],
    ["How Can We Support You?", "Parents, schools and professionals", "index.html#support"],
    ["Our Programmes", "PI Digital, Mother's Grace, CRE", "index.html#programmes"],
    ["Our Impact", "Numbers and reach", "index.html#impact"],
    ["From the Field", "Teacher stories", "index.html#field"],
    ["Upcoming Workshops & Webinars", "Training and events", "index.html#workshops"],
    ["Advisory Committee", "Our experts", "index.html#advisory"],
    ["Meet Our Partners", "Partner with us", "index.html#partners"],
    ["Latest Blogs", "Stories and articles", "index.html#blogs"],
    ["Contact Us", "Address, email and phone", "index.html#contact"],
    ["PI Digital", "The Project Inclusion app", "pi-digital.html"],
    ["PI Digital for Teachers", "App for teachers", "pi-digital.html#teachers"],
    ["PI Digital for Parents", "App for parents", "pi-digital.html#parents"],
    ["Mother's Grace", "Child development centres", "mothers-grace.html"],
    ["Find a Centre", "Mother's Grace centres", "mothers-grace.html#centres"],
    ["CRE Programme", "Continuing Rehabilitation Education", "professional-development.html#cre"],
    ["About Us", "Our story and approach", "about-us.html"],
    ["Children & Families", "Support for families", "children-families.html"],
    ["Schools & Organisations", "Support for schools", "schools-organisations.html"],
    ["Professional Development", "Training and certification", "professional-development.html"],
    ["Resources", "Library, research, blogs", "resources.html"],
    ["Case Studies", "Stories of change", "case-studies.html"],
  ];

  const form = header.querySelector(".hdr-search");
  const input = form ? form.querySelector("input") : null; // some headers (the demo's header B) have no search box
  const list = document.getElementById("hdr-results");
  let active = -1;

  const closeResults = () => {
    if (!list || !input) return;
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    active = -1;
  };
  const render = (q) => {
    const term = q.trim().toLowerCase();
    if (!term) return closeResults();
    const hits = INDEX.filter(([t, d]) => (t + " " + d).toLowerCase().includes(term)).slice(0, 7);
    list.innerHTML = hits.length
      ? hits.map(([t, d, u], i) => `<li role="option"><a href="${H(u)}" data-i="${i}">${t}<small>${d}</small></a></li>`).join("")
      : '<li class="hdr-none">No results found</li>';
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    active = -1;
  };
  const move = (dir) => {
    const links = [...list.querySelectorAll("a")];
    if (!links.length) return;
    active = (active + dir + links.length) % links.length;
    links.forEach((a, i) => a.classList.toggle("is-active", i === active));
  };
  if (form && input && list) {
    input.addEventListener("input", () => render(input.value));
    input.addEventListener("focus", () => render(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const links = [...list.querySelectorAll("a")];
      const target = links[active] || links[0];
      if (target) { location.href = target.getAttribute("href"); closeResults(); }
    });
    list.addEventListener("click", () => closeResults());
  }

  document.addEventListener("click", (e) => { if (!e.target.closest(".hdr-search")) closeResults(); }, S);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeResults();
    setMenu(false);
  }, S);

  /* ---------- Scrolling: measure the white row, and keep the header tucked away during in-page jumps ---------- */
  const topRow = header.querySelector(".hdr-top");
  const measure = () => header.style.setProperty("--hdr-top-h", topRow.offsetHeight + "px");
  measure();
  window.addEventListener("resize", measure, S);
  window.addEventListener("load", measure, S);
  // Also re-measure whenever the white row changes size (web fonts loading, text size changes, a header swap)
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(measure);
    ro.observe(topRow);
    ac.signal.addEventListener("abort", () => ro.disconnect());
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const href = a.getAttribute("href");
    if (href && href.charAt(0) === "#" && href.length > 1) window.__navLockUntil = performance.now() + 1100;
  }, S);
})();
