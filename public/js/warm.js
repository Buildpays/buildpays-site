// PayKicker homepage, direction B. Three jobs:
// 1. The menu on narrow screens.
// 2. The front door: picking a door grows that door's colour to fill the screen, then opens its section in the same
//    colour with the other two products stepped aside (html[data-world]). Without script, or with reduced motion,
//    the door is a plain anchor and every section stays on the page.
// 3. The enquiry form's product boxes follow the chosen door, so a crew owner who books a demo has "crew system" ticked.
(function () {
  "use strict";
  var root = document.documentElement;
  var WORLDS = { cafe: "square", bills: "invoices", crews: "all" };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");

  function onReady(fn) {
    if (document.readyState !== "loading") fn(); else document.addEventListener("DOMContentLoaded", fn);
  }

  function tickForm(world) {
    var key = WORLDS[world];
    if (!key) return;
    var box = document.querySelector('#demoForm .picks input[data-key="' + key + '"]');
    if (box) box.checked = true;
  }

  function setWorld(world) {
    if (WORLDS[world]) { root.setAttribute("data-world", world); tickForm(world); }
    else root.removeAttribute("data-world");
  }

  function land(world) {
    var sec = document.getElementById(world);
    if (!sec) return;
    sec.scrollIntoView({ behavior: "instant", block: "start" });
    var h = sec.querySelector("h2");
    if (h) h.focus({ preventScroll: true });
  }

  function go(world, fromEl) {
    var sec = document.getElementById(world);
    if (!sec) return;
    if (history.pushState) history.pushState({ world: world }, "", "#" + world);
    var canWipe = fromEl && !reduce.matches && typeof Element.prototype.animate === "function" &&
      window.CSS && CSS.supports("clip-path", "inset(0 round 1px)");
    if (!canWipe) { setWorld(world); land(world); return; }

    var r = fromEl.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    var radius = getComputedStyle(fromEl).borderTopLeftRadius || "28px";
    var from = "inset(" + r.top + "px " + (vw - r.right) + "px " + (vh - r.bottom) + "px " + r.left + "px round " + radius + ")";
    var wipe = document.createElement("div");
    wipe.className = "wipe " + (sec.className.match(/w-\w+/) || [""])[0];
    wipe.setAttribute("aria-hidden", "true");
    wipe.style.clipPath = from;
    document.body.appendChild(wipe);

    var grow = wipe.animate(
      [{ clipPath: from }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }],
      { duration: 560, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }
    );
    grow.onfinish = function () {
      setWorld(world);
      land(world);
      var fade = wipe.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" });
      fade.onfinish = function () { wipe.remove(); };
    };
  }

  onReady(function () {
    // Menu
    var nav = document.querySelector(".nav");
    var btn = nav && nav.querySelector(".menu-btn");
    if (btn) {
      var label = btn.querySelector("span"), use = btn.querySelector("use");
      var set = function (open) {
        nav.classList.toggle("open", open);
        btn.setAttribute("aria-expanded", String(open));
        if (label) label.textContent = open ? "Close" : "Menu";
        if (use) use.setAttribute("href", open ? "#i-close" : "#i-menu");
      };
      btn.addEventListener("click", function () { set(!nav.classList.contains("open")); });
      nav.querySelectorAll(".links a").forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("open")) { set(false); btn.focus(); }
      });
    }
    if (nav) {
      var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    // Doors
    document.querySelectorAll(".door[data-world]").forEach(function (door) {
      door.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
        e.preventDefault();
        go(door.getAttribute("data-world"), door);
      });
    });

    // "Not your world?" switches
    document.querySelectorAll(".other [data-goto]").forEach(function (b) {
      b.addEventListener("click", function () {
        var w = b.getAttribute("data-goto");
        if (w === "all") {
          var from = root.getAttribute("data-world");
          setWorld(null);
          if (history.pushState) history.pushState(null, "", location.pathname + location.search);
          if (from) land(from);
          return;
        }
        go(w, b.closest(".world"));
      });
    });

    // A demo booked from a section ticks that section's product.
    document.querySelectorAll("[data-pick]").forEach(function (a) {
      a.addEventListener("click", function () {
        var box = document.querySelector('#demoForm .picks input[data-key="' + a.getAttribute("data-pick") + '"]');
        if (box) box.checked = true;
      });
    });

    // Arriving on /#cafe, /#bills or /#crews opens that world.
    var h = location.hash.slice(1);
    if (WORLDS[h]) setWorld(h);
    window.addEventListener("popstate", function () {
      var w = location.hash.slice(1);
      setWorld(WORLDS[w] ? w : null);
    });
  });
})();
