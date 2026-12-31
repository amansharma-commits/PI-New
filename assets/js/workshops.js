/* Upcoming Workshops & Webinars: live status of the Doubt Clearing Session, and webinars ordered and labelled by date.
   All times are India time (UTC+5:30, no daylight saving), whatever the visitor's own time zone. */
(function () {
  "use strict";
  var list = document.querySelector("[data-ws-list]"), root = list && list.querySelector("[data-sessions]");
  if (!root) return;
  var MIN = 60000, DAY = 86400000, IST = 330 * MIN;
  var WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  function el(tag, cls, text) { var e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; }
  function newTab(a, url) {
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.appendChild(el("span", "visually-hidden", " (opens in a new tab)"));
  }
  function fmt(d, o) { o.timeZone = "Asia/Kolkata"; return new Intl.DateTimeFormat(o.hour ? "en-US" : "en-GB", o).format(d); }

  /* ---------- Doubt Clearing Session ---------- */
  var hm = root.dataset.time.split(":"), start = (+hm[0] * 60 + +hm[1]) * MIN, length = +root.dataset.minutes * MIN;
  var days = root.dataset.days.split(",").map(Number), off = root.dataset.off.split(",");
  var status = root.querySelector("[data-ws-status]"), join = root.querySelector("[data-ws-join]");
  // "Join Now" stays disabled until the session is live and a meeting link (data-join) is set
  var enter = null;
  if (root.dataset.join) {
    enter = el("a", "btn btn--primary ws-act", "Join Now");
    newTab(enter, root.dataset.join);
    enter.hidden = true;
    root.appendChild(enter);
  }

  function session() {
    var now = Date.now() + IST, midnight = Math.floor(now / DAY) * DAY, text = "";
    for (var i = 0; i < 60 && !text; i++) {
      var day = midnight + i * DAY, d = new Date(day);
      if (days.indexOf(d.getUTCDay()) < 0 || off.indexOf(d.toISOString().slice(0, 10)) >= 0 || now >= day + start + length) continue;
      if (now >= day + start) text = "Live now";
      else if (!i) {
        var m = Math.ceil((day + start - now) / MIN), h = Math.floor(m / 60);
        text = "Starts in " + (h ? h + " hr" + (m % 60 ? " " + m % 60 + " min" : "") : m + " min");
      } else text = i === 1 ? "Next session tomorrow" : "Next session on " + WEEK[d.getUTCDay()];
    }
    status.classList.toggle("is-live", text === "Live now");
    status.hidden = !text;
    if (enter) { enter.hidden = text !== "Live now"; join.hidden = !enter.hidden; }
    if (status.textContent !== text) status.textContent = text;
  }

  /* ---------- Webinars ---------- */
  var items = Array.prototype.slice.call(list.querySelectorAll(".ws-item")), signature = null;

  function dress(item, kind) {
    var main = item.querySelector(".ws-main"), past = kind === "Past webinar", s = new Date(item.dataset.start), e = new Date(item.dataset.end);
    Array.prototype.forEach.call(item.querySelectorAll(".ws-kind, .ws-when, .ws-act"), function (o) { o.remove(); });
    main.insertBefore(el("p", "ws-kind" + (kind === "Live now" ? " is-live" : ""), kind), main.firstChild);
    var t = { hour: "numeric", minute: "2-digit" };
    if (!past) main.insertBefore(el("p", "ws-when", fmt(s, { weekday: "long" }) + ", " + fmt(s, t) + " to " + fmt(e, t) + " India time"), item.querySelector(".ws-by"));
    item.classList.toggle("is-past", past);
    var more = item.querySelector("summary"); // optional details
    if (more) more.textContent = past ? "What it covered" : "What it covers";
    var link = past ? item.dataset.recording : item.dataset.register;
    if (past && !link) return;
    var a = el("a", "ws-act btn " + (past ? "btn--outline" : "btn--primary"), past ? "Watch recording" : "Explore Webinar");
    if (link) newTab(a, link); else a.href = "#contact";
    item.appendChild(a);
  }
  function webinars() {
    var now = Date.now(), up = [], old = [];
    items.forEach(function (i) { (Date.parse(i.dataset.end) > now ? up : old).push(i); });
    var by = function (a, b) { return Date.parse(a.dataset.start) - Date.parse(b.dataset.start); };
    up.sort(by); old.sort(by).reverse();
    var live = up.length && Date.parse(up[0].dataset.start) <= now, sig = up.length + "/" + live;
    if (sig === signature) return;
    signature = sig;
    up.forEach(function (i, n) { dress(i, n ? "Coming up" : live ? "Live now" : "Next webinar"); });
    old.forEach(function (i, n) { dress(i, "Past webinar"); i.hidden = n > 0; });
    // Large photo card: the next webinar, or the latest past one while nothing is planned. The regular session sits beside it;
    // further webinars and the latest past one follow as slim rows.
    var main = up[0] || old[0];
    items.forEach(function (i) { i.classList.toggle("is-feature", i === main); });
    list.classList.toggle("is-quiet", !up.length);
    up.slice(0, 1).concat(root, up.slice(1), old).forEach(function (i) { list.appendChild(i); });
  }
  // No webinar listed at all: the regular session gets the whole space
  if (!items.length) {
    list.parentNode.classList.add("is-solo");
  }

  function refresh() { session(); webinars(); }
  refresh();
  setInterval(refresh, 15000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) refresh(); });
})();
