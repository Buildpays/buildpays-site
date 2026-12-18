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
    window.dispatchEvent(new Event("resize")); // the theatre re-measures its tracks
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

  /* 3. the nav's hairline once the page scrolls (the theatre itself is js/a-theatre.js) */
  function navLine() { if (nav) nav.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", navLine, { passive: true });
  navLine();

  /* the enquiry form: on a phone the optional fields sit behind "Add more detail"; wider, they are always open.
     Every field stays in the form either way, so a send carries exactly the same names as before. */
  var more = doc.getElementById("f-more"), formNarrow = matchMedia("(max-width:640px)");
  function foldMore() { if (more) more.open = !formNarrow.matches; }
  foldMore();
  if (formNarrow.addEventListener) formNarrow.addEventListener("change", foldMore);
})();
