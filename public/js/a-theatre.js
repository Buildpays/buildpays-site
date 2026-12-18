// PayKicker direction A: the product theatre (css/a-parts.css). Each [data-theatre] track gets --p (0 to 1):
// wide screens, from how far its pinned track has scrolled; phones (no pin), from how far its coded lines have come
// into view. With reduced motion --p is never written, so the finished state (CSS default --p:1) stands still.
(function () {
  "use strict";
  var doc = document;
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
  measure();
})();
