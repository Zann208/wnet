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
    'body.my #main .box>b:first-child{line-height:1.7}' +
    'body.my #notes .topic-block>h4::before{content:"ခေါင်းစဉ်"!important}';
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
    var s = document.createElement("script"); s.src = "i18n/my.js?v=20261127-2";
    s.onload = function () { loading = false; var w = waiting; waiting = []; w.forEach(function (f) { f(); }); };
    s.onerror = function () { loading = false; LANG = "en"; store.set("lang", "en"); var w = waiting; waiting = []; w.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }

  /* Labels that other scripts generate at runtime (no data-i18n key in the page). */
  var DYN = {
    "SECTION OVERVIEW": "ကဏ္ဍ အကျဉ်းချုပ်",
    "Each section is separated into an overview and individual topic cards. The technical content is unchanged; only the reading structure has been reorganized.": "ကဏ္ဍတစ်ခုစီကို အကျဉ်းချုပ်နဲ့ ခေါင်းစဉ် card တွေအဖြစ် ခွဲထားတယ်။ နည်းပညာ အကြောင်းအရာ မပြောင်းဘူး; ဖတ်ရလွယ်အောင် ပုံစံပဲ ပြန်စီထားတယ်။",
    "Chapter quick navigation": "အခန်း အမြန်သွားရန်",
    "mark done": "ပြီးပြီ"
  }, DORIG = new WeakMap();
  function paintDyn(my) {
    var root = document.getElementById("main") || document.body;
    root.querySelectorAll(".topic-label,.chiTitle,#notes .lede,#notes p,label,span,div").forEach(function (el) {
      if (el.children.length) return;
      var cur = el.textContent, en = DORIG.has(el) ? DORIG.get(el) : cur.trim();
      if (!DYN.hasOwnProperty(en)) return;
      if (!DORIG.has(el)) DORIG.set(el, en);
      var want = my ? DYN[en] : en;
      if (cur !== want) el.textContent = want;
    });
    /* text that sits next to a control, e.g. <label><input> mark done</label> */
    root.querySelectorAll("label").forEach(function (el) {
      el.childNodes.forEach(function (n) {
        if (n.nodeType !== 3) return;
        var en = n.__en || n.nodeValue.trim();
        if (!DYN.hasOwnProperty(en)) return;
        n.__en = en;
        n.nodeValue = " " + (my ? DYN[en] : en);
      });
    });
  }

  function paint() {
    if (LANG === "my" && !window.WN_MY) { load(paint); return; }
    var M = (LANG === "my" && window.WN_MY) ? window.WN_MY.s : null;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (!ORIG.has(el)) ORIG.set(el, el.innerHTML);
      var v = M && M[el.getAttribute("data-i18n")], want = v || ORIG.get(el);
      if (el.innerHTML !== want) el.innerHTML = want;
    });
    paintDyn(LANG === "my");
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
