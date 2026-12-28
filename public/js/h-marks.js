// The pen marks and arrows draw themselves once, when they come into view. Without script, or with reduced motion,
// they are simply there.
(function () {
  "use strict";
  // the home form: on a phone the optional fields sit behind "Add more detail"; every field stays in the form
  var more = document.getElementById("f-more"), narrow = matchMedia("(max-width:640px)");
  function fold() { if (more) more.open = !narrow.matches; }
  fold();
  if (narrow.addEventListener) narrow.addEventListener("change", fold);

  var els = document.querySelectorAll(".pen,.arr");
  if (!els.length || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("pens-on");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("drawn"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  els.forEach(function (e) { io.observe(e); });
})();
