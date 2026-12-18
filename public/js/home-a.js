// PayKicker homepage, direction A. Three jobs, no dependencies:
//  1. the nav menu on narrow screens and the nav's hairline once the page scrolls;
//  2. the front door: choosing a door swaps the product on the stage (ARIA tabs, arrow keys) and, once a visitor
//     has chosen, folds away the other two doors' sections (a row near the end opens them again);
//  3. the theatre: each door's pinned stage gets --p (0 to 1) from how far its track has scrolled. CSS does the
//     rest. With reduced motion --p is never written, so the finished state (the default, --p:1) stands still.
(function () {
  "use strict";
  var doc = document;

  /* 1. nav */
  var btn = doc.querySelector(".menu-btn"), links = doc.getElementById("navlinks"), nav = doc.querySelector(".nav");
  if (btn && links) {
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) { links.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.querySelector("use").setAttribute("href", "#i-menu"); }
    });
  }

  /* 2. the front door */
  var tabs = Array.prototype.slice.call(doc.querySelectorAll(".door-tab"));
  var stage = doc.querySelector(".stage");
  var also = doc.querySelector(".also");
  var DOORS = ["square", "bills", "crews"];

  function show(door, focus) {
    tabs.forEach(function (t) {
      var on = t.dataset.door === door;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    doc.querySelectorAll(".door-panel").forEach(function (p) { p.classList.toggle("is-on", p.dataset.door === door); });
    doc.querySelectorAll(".stage-shot").forEach(function (s) {
      var on = s.dataset.door === door;
      s.classList.toggle("is-on", on);
      var img = s.querySelector("img");
      if (on && img.loading === "lazy") img.loading = "eager";
    });
    if (stage) stage.dataset.door = door;
  }

  // Once chosen, the page is that door's world: the other two sections fold away.
  function choose(door) {
    DOORS.forEach(function (d) {
      var sec = doc.getElementById(d);
      if (sec) sec.hidden = d !== door;
    });
    if (also) {
      also.hidden = false;
      also.querySelectorAll("button").forEach(function (b) { b.hidden = b.dataset.open === door; });
    }
    measure();
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t.dataset.door); choose(t.dataset.door); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, n = tabs.length, j = -1;
      if (k === "ArrowDown" || k === "ArrowRight") j = (i + 1) % n;
      else if (k === "ArrowUp" || k === "ArrowLeft") j = (i - 1 + n) % n;
      else if (k === "Home") j = 0;
      else if (k === "End") j = n - 1;
      if (j < 0) return;
      e.preventDefault();
      show(tabs[j].dataset.door, true);
      choose(tabs[j].dataset.door);
    });
  });

  if (also) also.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-open]");
    if (!b) return;
    var d = b.dataset.open;
    show(d); choose(d);
    var sec = doc.getElementById(d);
    if (sec) sec.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  // A link straight to a door (#square, #bills, #crews, e.g. from an ad) opens that door.
  var h = location.hash.slice(1);
  if (DOORS.indexOf(h) > -1) { show(h); choose(h); }

  /* 3. the theatre */
  var tracks = Array.prototype.slice.call(doc.querySelectorAll("[data-theatre]"));
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var narrow = matchMedia("(max-width:1080px)"); // phones: no pin; rows resolve as the coded lines come into view
  var ticking = false, geo = [];

  function measure() {
    var y = window.scrollY;
    geo = tracks.map(function (t) {
      var r = t.getBoundingClientRect();
      return { el: t, top: r.top + y, h: t.offsetHeight };
    });
    frame();
  }
  function frame() {
    ticking = false;
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 8);
    if (still.matches) { tracks.forEach(function (t) { t.style.removeProperty("--p"); }); return; }
    var y = window.scrollY, vh = window.innerHeight;
    if (narrow.matches) {
      for (var k = 0; k < geo.length; k++) {
        var m = geo[k].el.querySelector(".mech");
        if (!m || !geo[k].h) continue;
        var r = m.getBoundingClientRect();
        var q = (vh * 0.92 - r.top) / (r.height + vh * 0.05);
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        geo[k].el.style.setProperty("--p", q.toFixed(4));
      }
      return;
    }
    for (var i = 0; i < geo.length; i++) {
      var g = geo[i];
      if (!g.h) continue;
      var run = g.h - vh;
      var p = run > 0 ? (y - g.top + vh * 0.12) / run : 1;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      g.el.style.setProperty("--p", p.toFixed(4));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  if (still.addEventListener) { still.addEventListener("change", measure); narrow.addEventListener("change", measure); }

  /* the enquiry form: on a phone the optional fields sit behind "Add more detail"; wider, they are always open.
     Every field stays in the form either way, so a send carries exactly the same names as before. */
  var more = doc.getElementById("f-more"), formNarrow = matchMedia("(max-width:640px)");
  function foldMore() { if (more) more.open = !formNarrow.matches; }
  foldMore();
  if (formNarrow.addEventListener) formNarrow.addEventListener("change", foldMore);
  measure();
})();
