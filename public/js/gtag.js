// GA4 bootstrap — was an inline <script> on every page. Moved to a file so the site's
// Content-Security-Policy can drop 'unsafe-inline' for scripts (security audit A24, 7 Sep 2026).
// The async gtag.js tag stays in each page's <head>; it drains this queue whenever it loads.
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag("js", new Date());
gtag("config", "G-4DGX8VDBNH");

/* ---------------------------------------------------------------------------
   Google Ads conversion tracking.

   PAID ADS DO NOT WORK WITHOUT THIS. GA4 measures what happened; the Ads tag is
   what lets Google bid toward enquiries instead of toward clicks. Until the two
   constants below are filled in, every ad dollar buys traffic with no feedback.

   To turn it on (both values come from the Google Ads account, once it exists):
     1. Google Ads -> Goals -> Conversions -> New conversion action -> Website.
     2. Name it "Demo enquiry". Category: Submit lead form. Value: leave blank
        (a lead is not a sale yet). Count: One.
     3. It gives you a tag id "AW-0000000000" and a label "AbC-D_efGhIjKlMnOp".
     4. Put the tag id in ADS_ID here, and the label in ADS_LEAD_LABEL in lead.js.
     5. Deploy, then use the Google Tag Assistant to confirm it fires on submit.

   Leave them empty and nothing happens: no extra network call, no console error.
   The CSP already allows googletagmanager.com, so no header change is needed.
--------------------------------------------------------------------------- */
window.PK_ADS_ID = "AW-18538204607";   // PayKicker's own Google Ads account 306-175-8733   // e.g. "AW-0000000000"

if (window.PK_ADS_ID) {
  gtag("config", window.PK_ADS_ID);
}

/* ---------------------------------------------------------------------------
   "Start free click" (TR, 26 Oct 2026: the Square-sync Google Ads campaign). Sign-ups happen on
   app.paykicker.com.au, where this site's tag does not run, so the click on a sign-up link IS the
   conversion the ads bid toward. Inert until PK_SIGNUP_LABEL holds the label of the "Start free click"
   conversion action (Google Ads -> Goals -> Conversions). GA4 also gets a sign_up_click event.
--------------------------------------------------------------------------- */
window.PK_SIGNUP_LABEL = "6qQOCPWXrqodEL-b2odF";   // "Start free click" (Google Ads, created 26 Oct 2026)

(function () {
  "use strict";
  function signupLink(el) {
    for (var a = el; a && a !== document; a = a.parentNode) {
      if (a.tagName === "A" && /^https:\/\/app\.paykicker\.com\.au\/(signup|partners)/.test(a.href || "")) return a;
    }
    return null;
  }
  document.addEventListener("click", function (e) {
    var a = signupLink(e.target);
    if (!a) return;
    var where = (a.href.match(/for=([a-z]+)/) || [])[1] || (a.href.indexOf("/partners") > 0 ? "partners" : "signup");
    try { gtag("event", "sign_up_click", { link_url: a.href, product: where, transport_type: "beacon" }); } catch (err) {}
    if (window.PK_ADS_ID && window.PK_SIGNUP_LABEL) {
      try { gtag("event", "conversion", { send_to: window.PK_ADS_ID + "/" + window.PK_SIGNUP_LABEL, transport_type: "beacon" }); } catch (err) {}
    }
  }, true);
})();

/* ---------------------------------------------------------------------------
   Where a visitor came from rides onto every sign-up link (15 Dec 2026; rebuilt 29 Dec 2026 with the app's pass 1395, which says it
   in PayKicker's own "New sign-up" email). Kept in sessionStorage from the first page, so clicking around keeps it:
     pk_tags   the ad's or email's words on the address (utm_*, and Google's click number: gclid, or gbraid / wbraid on an iPhone).
               A later address with such words replaces them; a later plain address does not. A Google ad with a click number and no
               words is said as google / cpc.
     pk_first  who sent them and where they landed, "www.google.com /square-sales": the host and the path only, never the rest of
               either address.
   A link that already names a utm_source keeps its own words, and still gets the click number. Changes hrefs only; the click
   handler above reads a.href as before. Never throws.
--------------------------------------------------------------------------- */
(function () {
  "use strict";
  var WORDS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"], CLICKS = ["gclid", "gbraid", "wbraid"], fresh = false;   // fresh: this very address carried the words
  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function tags() {
    var out = null, q = new URLSearchParams(location.search);
    WORDS.concat(CLICKS).forEach(function (k) { var v = q.get(k); if (v) { out = out || {}; out[k] = String(v).slice(0, 200); } });
    if (!out && q.get("gad_source")) out = {};                       // an ad whose click number was taken off the address
    // a later click from another place replaces an earlier ad: Facebook puts its number on every link, TikTok and LinkedIn on ads
    if (!out) out = q.get("fbclid") ? { utm_source: "facebook" } : q.get("ttclid") ? { utm_source: "tiktok", utm_medium: "paid" } : q.get("li_fat_id") ? { utm_source: "linkedin", utm_medium: "paid" } : null;
    if (out) {
      if (!out.utm_source && (out.gclid || out.gbraid || out.wbraid || q.get("gad_source"))) { out.utm_source = "google"; out.utm_medium = "cpc"; }
      set("pk_tags", JSON.stringify(out)); fresh = true;
      return out;
    }
    try { var kept = JSON.parse(get("pk_tags") || "null"); if (kept && typeof kept === "object") return kept; } catch (e) {}
    return {};
  }
  function first() {
    var v = get("pk_first");
    if (v && !fresh) return v;   // a visit with its own words also says its own landing page
    var host = "";
    try { host = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    if (host === location.hostname) host = "";
    v = (host + " " + location.pathname.slice(0, 80)).trim();
    set("pk_first", v);
    return v;
  }
  function decorate() {
    try {
      var t = tags(), from = first();
      document.querySelectorAll('a[href^="https://app.paykicker.com.au/signup"]').forEach(function (a) {
        try {
          var u = new URL(a.href), own = !!u.searchParams.get("utm_source");
          if (!/^\/signup(\/|$)/.test(u.pathname)) return;
          WORDS.concat(CLICKS).forEach(function (k) { if (t[k] && !u.searchParams.has(k) && !(own && WORDS.indexOf(k) > -1)) u.searchParams.set(k, t[k]); });
          if (from && !u.searchParams.has("from")) u.searchParams.set("from", from);
          a.href = u.toString();
        } catch (e) {}
      });
    } catch (e) {}
  }
  window.pkTagLinks = decorate;   // a page that builds its sign-up links later (js/join.js) calls it again
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", decorate);
  else decorate();
})();
