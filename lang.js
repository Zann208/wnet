/* EN / MY (Burmese) layer. Elements carrying data-i18n="key" are swapped with the Burmese text in
   i18n/my.js, which loads only when Burmese is chosen. Missing keys fall back to English. */
"use strict";
(function () {
  if (window.__wnLangLoaded) return; window.__wnLangLoaded = true;
  var ORDER = ["en", "my"], LANG = store.get("lang", "en"), ORIG = new WeakMap(), loading = false, waiting = [];
  if (ORDER.indexOf(LANG) < 0) LANG = "en";

  var css = document.createElement("style");
  css.textContent =
    'body.my{font-family:"Noto Sans Myanmar","Myanmar Text","Myanmar Sangam MN","Padauk",var(--sans);line-height:1.95}' +
    'body.my #main p,body.my #main li,body.my #main td,body.my #main .box,body.my #main .tldr,body.my #main summary{line-height:1.95}' +
    'body.my #main h1,body.my #main h2,body.my #main h3,body.my #main h4{line-height:1.6;letter-spacing:0!important}' +
    'body.my #main h4,body.my #main .tag,body.my #main .bl,body.my #main th{text-transform:none!important;letter-spacing:0!important}' +
    'body.my #main .box>b:first-child{line-height:1.7}';
  document.head.appendChild(css);

  function load(cb) {
    if (!document.getElementById("myFont")) {
      var l = document.createElement("link"); l.id = "myFont"; l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Myanmar:wght@400;600;700&display=swap";
      document.head.appendChild(l);
    }
    if (window.WN_MY) { cb(); return; }
    waiting.push(cb);
    if (loading) return; loading = true;
    var s = document.createElement("script"); s.src = "i18n/my.js?v=20261127-1";
    s.onload = function () { loading = false; var w = waiting; waiting = []; w.forEach(function (f) { f(); }); };
    s.onerror = function () { loading = false; LANG = "en"; store.set("lang", "en"); var w = waiting; waiting = []; w.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }

  function paint() {
    if (LANG === "my" && !window.WN_MY) { load(paint); return; }
    var M = (LANG === "my" && window.WN_MY) ? window.WN_MY.s : null;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (!ORIG.has(el)) ORIG.set(el, el.innerHTML);
      var v = M && M[el.getAttribute("data-i18n")], want = v || ORIG.get(el);
      if (el.innerHTML !== want) el.innerHTML = want;
    });
    document.documentElement.lang = LANG;
    document.body.classList.toggle("my", LANG === "my");
    document.dispatchEvent(new CustomEvent("wn-lang", { detail: LANG }));
  }

  window.wnGetLang = function () { return LANG; };
  window.wnSetLang = function (l) {
    if (ORDER.indexOf(l) < 0 || l === LANG) return;
    LANG = l; store.set("lang", LANG); paint();
  };
  window.wnApplyLang = paint;
  if (LANG === "my") paint();
})();
