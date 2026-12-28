// The pen marks and arrows draw themselves once, when they come into view. Without script, or with reduced motion,
// they are simply there.
(function () {
  "use strict";
  // the home form: on a phone the optional fields sit behind "Add more detail"; every field stays in the form
  var more = document.getElementById("f-more"), narrow = matchMedia("(max-width:640px)");
  function fold() { if (more) more.open = !narrow.matches; }
  fold();
  if (narrow.addEventListener) narrow.addEventListener("change", fold);

  // the film plays by itself, silent, while it is in view; a person's own pause is respected, and reduced motion waits for a press
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
    document.querySelectorAll(".film video").forEach(function (v) {
      var mine = false, stopped = false;
      v.addEventListener("pause", function () { if (!mine && !v.ended) stopped = true; mine = false; });
      v.addEventListener("play", function () { stopped = false; });
      new IntersectionObserver(function (es) {
        var e = es[es.length - 1];
        if (e.isIntersecting && !stopped && !v.ended) { var p = v.play(); if (p) p.catch(function () {}); }
        else if (!e.isIntersecting && !v.paused) { mine = true; v.pause(); }
      }, { threshold: .5 }).observe(v);
    });
  }

  var els = document.querySelectorAll(".pen,.arr");
  if (!els.length || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("pens-on");
  // Watch what the mark belongs to, not the mark: an element clipped to nothing may never report as visible.
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll(".pen,.arr").forEach(function (m) { if (m.parentElement === e.target) m.classList.add("drawn"); });
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  els.forEach(function (e) { io.observe(e.parentElement); });
})();
