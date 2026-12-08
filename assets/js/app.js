/* ==========================================================================
   Basma Dental — app.js
   Bilingual rendering (AR/EN), header/footer, dynamic lists, booking wizard.
   ========================================================================== */
(function () {
  "use strict";

  var C = window.CONFIG || {};
  var PAGE = document.body.getAttribute("data-page") || "home";
  var lang = localStorage.getItem(C.storageKey || "basma-lang") || C.defaultLang || "ar";
  var T = null;              // current translation object
  var cache = {};            // lang -> translations

  var NAV = [
    ["home", "index.html"],
    ["services", "services.html"],
    ["doctors", "doctors.html"],
    ["about", "about.html"],
    ["reviews", "reviews.html"],
    ["faq", "faq.html"],
    ["contact", "contact.html"]
  ];

  /* ---------- helpers ---------- */
  function el(sel, root) { return (root || document).querySelector(sel); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function get(obj, path) {
    return path.split(".").reduce(function (o, k) { return (o == null ? undefined : o[k]); }, obj);
  }
  function t(key) { var v = get(T, key); return v == null ? "" : v; }

  function load(l) {
    if (cache[l]) return Promise.resolve(cache[l]);
    return fetch("content/" + l + ".json?v=3").then(function (r) {
      if (!r.ok) throw new Error("content " + r.status);
      return r.json();
    }).then(function (j) { cache[l] = j; return j; });
  }

  /* ---------- i18n ---------- */
  function applyText(root) {
    all("[data-i18n]", root).forEach(function (n) {
      var v = get(T, n.getAttribute("data-i18n"));
      if (v != null && typeof v !== "object") n.textContent = v;
    });
    all("[data-i18n-ph]", root).forEach(function (n) {
      var v = get(T, n.getAttribute("data-i18n-ph"));
      if (v != null) n.setAttribute("placeholder", v);
    });
    all("[data-i18n-aria]", root).forEach(function (n) {
      var v = get(T, n.getAttribute("data-i18n-aria"));
      if (v != null) n.setAttribute("aria-label", v);
    });
  }

  function setDir() {
    var d = t("dir") === "ltr" ? "ltr" : "rtl";
    document.documentElement.setAttribute("dir", d);
    document.documentElement.setAttribute("lang", lang);
    document.body.classList.toggle("is-ltr", d === "ltr");
    var pt = t(PAGE + ".pageTitle") || t("brand.name");
    document.title = pt;
  }

  /* ---------- icons ---------- */
  var ICON = {
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5L17 13l4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.2 2 2 0 0 1 6.5 3z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    tag: '<svg viewBox="0 0 24 24"><path d="M4 12.5V5h7.5l8 8-7 7-8-8z"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 0 1-11.8 7L4 20l1.1-4A8 8 0 1 1 20 12z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5.6 0 1-.5 1-1l-.2-1-1.6-.6-.8.9c-1-.4-1.9-1.3-2.3-2.3l.9-.8L11 8.6l-1-.2c-.5 0-1 .4-1 1z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7"/></svg>',
    tooth: '<svg viewBox="0 0 64 64"><path d="M32 15c-4 0-6.2 2.2-10 2.2-5.2 0-8.4 3.6-8.4 9.6 0 6.6 2.6 9.4 4 14.2 1.3 4.6 1.8 8.4 4.4 8.4 2.4 0 2.2-4.4 3-7.8.6-2.6 1.6-4.2 3.4-4.2s2.8 1.6 3.4 4.2c.8 3.4.6 7.8 3 7.8 2.6 0 3.1-3.8 4.4-8.4 1.4-4.8 4-7.6 4-14.2 0-6-3.2-9.6-8.4-9.6-3.8 0-6-2.2-10-2.2z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 4v4M12 16v4M4 12h4M16 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5 15 9M9 15l-2.5 2.5"/></svg>'
  };

  /* ---------- header / footer ---------- */
  function header() {
    var host = el("#site-header");
    if (!host) return;
    var links = NAV.map(function (n) {
      var cur = n[0] === PAGE ? ' aria-current="page"' : "";
      return '<a href="' + n[1] + '"' + cur + ' data-i18n="nav.' + n[0] + '"></a>';
    }).join("");
    host.innerHTML =
      '<div class="topbar"><div class="wrap">' +
        '<span class="tb-item">' + ICON.clock + '<span data-i18n="top.hoursLabel"></span> <span data-i18n="top.hours"></span></span>' +
        '<a class="tb-item" href="tel:' + (C.phone || "").replace(/\s/g, "") + '">' + ICON.phone + '<span data-i18n="top.callLabel"></span> <span class="phn" dir="ltr">' + esc(C.phone || "") + '</span></a>' +
      '</div></div>' +
      '<header class="site-head"><div class="wrap nav">' +
        '<a class="brand" href="index.html"><span class="mark">' + ICON.tooth + '</span>' +
          '<span><span data-i18n="brand.name"></span><small data-i18n="brand.tagline"></small></span></a>' +
        '<nav class="nav-links" id="navLinks">' + links + '</nav>' +
        '<div class="nav-side">' +
          '<button class="lang-switch" id="langSwitch" type="button">' + (lang === "ar" ? "English" : "العربية") + '</button>' +
          '<a class="btn btn-primary" href="contact.html" data-i18n="actions.book"></a>' +
          '<button class="burger" id="burger" type="button" aria-label="menu"><span></span></button>' +
        '</div>' +
      '</div></header>';
  }

  function footer() {
    var host = el("#site-footer");
    if (!host) return;
    var links = NAV.map(function (n) {
      return '<a href="' + n[1] + '" data-i18n="nav.' + n[0] + '"></a>';
    }).join("");
    host.innerHTML =
      '<footer class="site-foot"><div class="wrap">' +
        '<div class="foot-grid">' +
          '<div>' +
            '<a class="brand" href="index.html"><span class="mark">' + ICON.tooth + '</span><span><span data-i18n="brand.name"></span><small data-i18n="brand.tagline"></small></span></a>' +
            '<p style="margin-block-start:16px;font-size:14px;max-width:34ch" data-i18n="footer.about"></p>' +
            '<p style="margin-block-start:16px"><span class="demo-pill">● <span data-i18n="footer.demo"></span></span></p>' +
          '</div>' +
          '<div><h4 data-i18n="footer.linksTitle"></h4><div class="f-links">' + links + '</div></div>' +
          '<div><h4 data-i18n="footer.servicesTitle"></h4><div class="f-links" id="footServices"></div></div>' +
          '<div><h4 data-i18n="footer.contactTitle"></h4><div class="f-links">' +
            '<a href="tel:' + (C.phone || "").replace(/\s/g, "") + '" class="phn" dir="ltr">' + esc(C.phone || "") + '</a>' +
            '<a href="mailto:' + esc(C.email || "") + '">' + esc(C.email || "") + '</a>' +
            '<span data-i18n="contact.address"></span>' +
            '<a href="case-study.html" data-i18n="footer.case"></a>' +
          '</div></div>' +
        '</div>' +
        '<div class="foot-note"><span data-i18n="footer.rights"></span><span class="phn" dir="ltr">' + esc(C.phone || "") + '</span></div>' +
      '</div></footer>';
    var fs = el("#footServices");
    if (fs && T) {
      fs.innerHTML = (T.services.items || []).slice(0, 5).map(function (s) {
        return '<a href="services.html">' + esc(s.name) + '</a>';
      }).join("");
    }
  }

  /* ---------- dynamic sections ---------- */
  function renderTrust() {
    all('[data-render="trust"]').forEach(function (host) {
      host.innerHTML = (T.home.trust || []).map(function (x, i) {
        var icons = [ICON.calendar, ICON.tag, ICON.shield, ICON.wa];
        return '<div class="t-item">' + icons[i % 4] + '<div><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></div></div>';
      }).join("");
    });
  }

  function renderServices() {
    all('[data-render="services"]').forEach(function (host) {
      var limit = parseInt(host.getAttribute("data-limit") || "0", 10);
      var list = (T.services.items || []).slice(0, limit || 99);
      host.innerHTML = list.map(function (s, i) {
        return '<a class="svc-row" href="contact.html?service=' + encodeURIComponent(s.id) + '">' +
          '<span class="svc-num">' + String(i + 1).padStart(2, "0") + '</span>' +
          '<span class="svc-name">' + esc(s.name) + '<small>' + esc(s.desc) + '</small></span>' +
          '<span class="svc-meta">' + ICON.clock + esc(s.duration) + '</span>' +
          '<span class="svc-price">' + esc(s.price) + '</span>' +
          '<span class="svc-arrow">' + ICON.arrow + '</span>' +
        '</a>';
      }).join("");
    });
    var inc = el('[data-render="includes"]');
    if (inc) {
      inc.innerHTML = (T.services.includes || []).map(function (x) {
        return '<li>' + ICON.check + '<span>' + esc(x) + '</span></li>';
      }).join("");
    }
  }

  function renderDoctors() {
    all('[data-render="doctors"]').forEach(function (host) {
      host.innerHTML = (T.doctors.items || []).map(function (d) {
        var initials = (d.name || "").replace(/^(د\.|Dr\.)\s*/, "").split(" ")[0].charAt(0);
        return '<article class="doc-card rv">' +
          '<div class="avatar">' + esc(initials) + '</div>' +
          '<h3>' + esc(d.name) + '</h3>' +
          '<div class="doc-role">' + esc(d.role) + '</div>' +
          '<div class="doc-meta">' + esc(d.exp) + '</div>' +
          '<div class="doc-tags">' + (d.tags || []).map(function (tg) { return '<span class="tag">' + esc(tg) + '</span>'; }).join("") + '</div>' +
        '</article>';
      }).join("");
    });
  }

  function renderReviews() {
    var host = el('[data-render="reviews"]');
    if (host) {
      host.innerHTML = (T.reviews.items || []).map(function (r) {
        return '<article class="review rv">' +
          '<div class="stars">★★★★★</div>' +
          '<p>' + esc(r.text) + '</p>' +
          '<footer><span class="who">' + esc((r.name || "").charAt(0)) + '</span><span><b>' + esc(r.name) + '</b><small>' + esc(r.meta) + '</small></span></footer>' +
        '</article>';
      }).join("");
    }
  }

  function renderFaq() {
    var host = el('[data-render="faq"]');
    if (host) {
      host.innerHTML = (T.faq.items || []).map(function (q, i) {
        return '<details class="q"' + (i === 0 ? " open" : "") + '><summary>' + esc(q.q) + '</summary><div class="a">' + esc(q.a) + '</div></details>';
      }).join("");
    }
  }

  function renderAbout() {
    var p = el('[data-render="about-points"]');
    if (p) p.innerHTML = (T.home.aboutPoints || []).map(function (x) { return '<li>' + ICON.check + '<span>' + esc(x) + '</span></li>'; }).join("");
    var v = el('[data-render="about-values"]');
    if (v) v.innerHTML = (T.about.values || []).map(function (x) { return '<div class="cs-card"><b>' + esc(x.t) + '</b><p>' + esc(x.d) + '</p></div>'; }).join("");
    var e = el('[data-render="about-equip"]');
    if (e) e.innerHTML = (T.about.equip || []).map(function (x) { return '<li>' + ICON.check + '<span>' + esc(x) + '</span></li>'; }).join("");
    var s = el('[data-render="about-stats"]');
    if (s) s.innerHTML = (T.about.stats || []).map(function (x) { return '<div><b>' + esc(x.n) + '</b><span>' + esc(x.l) + '</span></div>'; }).join("");
  }

  function renderContact() {
    var h = el('[data-render="hours"]');
    if (h) h.innerHTML = (T.contact.hours || []).map(function (x) { return '<div><span>' + esc(x.d) + '</span><b>' + esc(x.t) + '</b></div>'; }).join("");
    var ph = el('[data-render="phone-link"]');
    if (ph) { ph.textContent = C.phone || ""; ph.setAttribute("href", "tel:" + (C.phone || "").replace(/\s/g, "")); }
    var em = el('[data-render="email-link"]');
    if (em) { em.textContent = C.email || ""; em.setAttribute("href", "mailto:" + (C.email || "")); }
  }

  /* ---------- booking wizard ---------- */
  var B = { step: 1, service: "", doctor: "", date: "", time: "", name: "" };
  var TIME_SLOTS = (function () {
    var out = [];
    for (var h = 10; h <= 20; h++) { out.push(pad(h) + ":00"); out.push(pad(h) + ":30"); }
    return out;
  })();
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function fmtDate(iso) {
    if (!iso) return "";
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    try {
      return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-GB",
        { weekday: "long", day: "numeric", month: "long" }).format(d);
    } catch (e) { return iso; }
  }
  function fmtTime(hm) {
    if (!hm) return "";
    var p = hm.split(":"), h = parseInt(p[0], 10), m = p[1];
    var suffix = h >= 12 ? (lang === "ar" ? "م" : "PM") : (lang === "ar" ? "ص" : "AM");
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ":" + m + " " + suffix;
  }
  function serviceName(id) { var s = (T.services.items || []).filter(function (x) { return x.id === id; })[0]; return s ? s.name : ""; }
  function doctorName(id) {
    if (!id) return t("booking.doctorAny");
    var d = (T.doctors.items || []).filter(function (x) { return x.id === id; })[0];
    return d ? d.name : "";
  }

  /* deterministic pseudo-availability so the demo looks like a real calendar */
  function available(iso, hm) {
    if (!iso) return false;
    var d = new Date(iso + "T00:00:00");
    var dow = d.getDay(); // 5 = Friday
    var h = parseInt(hm.split(":")[0], 10);
    if (dow === 5 && h < 14) return false;
    var seed = (d.getDate() * 31 + h * 7 + parseInt(hm.split(":")[1], 10)) % 11;
    if (seed === 0 || seed === 5) return false;
    var now = new Date();
    if (iso === now.toISOString().slice(0, 10)) {
      var mins = h * 60 + parseInt(hm.split(":")[1], 10);
      if (mins <= now.getHours() * 60 + now.getMinutes() + 60) return false;
    }
    return true;
  }

  function isoPlus(days) {
    var d = new Date(); d.setDate(d.getDate() + days);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function firstOpenDay() {
    for (var i = 0; i < 10; i++) {
      var iso = isoPlus(i);
      var open = TIME_SLOTS.filter(function (hm) { return available(iso, hm); }).length;
      if (open >= 3) return iso;
    }
    return isoPlus(1);
  }

  function bookingMarkup() {
    var today = new Date().toISOString().slice(0, 10);
    var svcOpts = (T.services.items || []).map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.name) + ' — ' + esc(s.price) + '</option>';
    }).join("");
    return '' +
    '<div class="booking" id="bookingCard">' +
      '<h2 data-i18n="booking.title"></h2>' +
      '<p class="sub" data-i18n="booking.sub"></p>' +
      '<div class="steps" id="steps">' +
        stepDot(1) + '<span class="bar"></span>' + stepDot(2) + '<span class="bar"></span>' + stepDot(3) + '<span class="bar"></span>' + stepDot(4) +
      '</div>' +
      '<div class="panel" data-step="1">' +
        '<div class="field"><label data-i18n="booking.serviceLabel"></label>' +
          '<select id="bService"><option value="" data-i18n="booking.servicePlaceholder"></option>' + svcOpts + '</select></div>' +
      '</div>' +
      '<div class="panel" data-step="2" hidden>' +
        '<div class="field"><label data-i18n="booking.doctorLabel"></label><select id="bDoctor"></select></div>' +
      '</div>' +
      '<div class="panel" data-step="3" hidden>' +
        '<div class="field"><label data-i18n="booking.dateLabel"></label>' +
          '<input type="date" id="bDate" min="' + today + '" value="' + today + '"></div>' +
        '<div class="field"><label data-i18n="booking.timeLabel"></label>' +
          '<div class="slots" id="bSlots"></div>' +
          '<p class="hint" style="margin-block-start:10px">' + ICON.clock + '<span data-i18n="booking.timeHint"></span></p></div>' +
      '</div>' +
      '<div class="panel" data-step="4" hidden>' +
        '<div class="field"><label data-i18n="booking.nameLabel"></label>' +
          '<input type="text" id="bName" data-i18n-ph="booking.namePlaceholder" autocomplete="name"></div>' +
        '<div class="summary" id="bSummary"></div>' +
      '</div>' +
      '<div class="actions">' +
        '<button class="btn btn-ghost" id="bBack" type="button" data-i18n="actions.back" hidden></button>' +
        '<button class="btn btn-dark" id="bNext" type="button" data-i18n="actions.next"></button>' +
        '<a class="btn btn-wa" id="bSend" href="#" target="_blank" rel="noopener" hidden>' + ICON.wa + '<span data-i18n="actions.send"></span></a>' +
      '</div>' +
      '<p class="hint">' + ICON.shield + '<span data-i18n="booking.hint"></span></p>' +
    '</div>';
  }
  function stepDot(n) {
    return '<span class="step-dot" data-dot="' + n + '"><i>' + n + '</i><span data-i18n="booking.step' + n + '"></span></span>';
  }

  function initBooking() {
    var host = el("#bookingHost");
    if (!host) return;
    host.innerHTML = bookingMarkup();
    applyText(host);
    var selSvc = el("#bService"), selDoc = el("#bDoctor"), date = el("#bDate"), slots = el("#bSlots");
    var name = el("#bName"), next = el("#bNext"), back = el("#bBack"), send = el("#bSend");
    var sum = el("#bSummary");

    function doctorsFor(svcId) {
      var all = (T.doctors.items || []);
      var map = { checkup: "karim", cleaning: "karim", filling: "karim", root: "karim", whitening: "ahmed", crown: "ahmed", implant: "ahmed", ortho: "mariam", kids: "salma" };
      var pref = map[svcId];
      var first = all.filter(function (d) { return d.id === pref; });
      var rest = all.filter(function (d) { return d.id !== pref; });
      return first.concat(rest);
    }
    function fillDoctors() {
      var opts = ['<option value="">' + esc(t("booking.doctorAny")) + "</option>"];
      doctorsFor(B.service).forEach(function (d) {
        opts.push('<option value="' + esc(d.id) + '">' + esc(d.name) + " — " + esc(d.role) + "</option>");
      });
      selDoc.innerHTML = opts.join("");
      selDoc.value = B.doctor || "";
    }
    function fillSlots() {
      var open = TIME_SLOTS.filter(function (hm) { return available(B.date, hm); });
      slots.innerHTML = open.length ? open.map(function (hm) {
        return '<button type="button" class="slot' + (B.time === hm ? " on" : "") + '" data-time="' + hm + '">' + fmtTime(hm) + "</button>";
      }).join("") : '<p class="hint" style="grid-column:1/-1"><span>' + esc(t("booking.noSlots")) + "</span></p>";
    }
    function updateSteps() {
      all(".step-dot", host).forEach(function (d) {
        var n = parseInt(d.getAttribute("data-dot"), 10);
        d.classList.toggle("on", n === B.step);
        d.classList.toggle("done", n < B.step);
      });
      all(".panel", host).forEach(function (p) {
        p.hidden = parseInt(p.getAttribute("data-step"), 10) !== B.step;
      });
      back.hidden = B.step === 1;
      next.hidden = B.step === 4;
      send.hidden = B.step !== 4;
      if (B.step === 4) renderSummary();
    }
    function renderSummary() {
      var rows = [
        [t("booking.sumService"), B.service ? serviceName(B.service) : t("booking.empty")],
        [t("booking.sumDoctor"), doctorName(B.doctor)],
        [t("booking.sumDate"), B.date ? fmtDate(B.date) : t("booking.empty")],
        [t("booking.sumTime"), B.time ? fmtTime(B.time) : t("booking.empty")],
        [t("booking.sumName"), B.name || t("booking.empty")]
      ];
      sum.innerHTML = '<div style="display:block;font-weight:800;margin-block-end:4px">' + esc(t("booking.summaryTitle")) + "</div>" +
        rows.map(function (r) { return "<div><span>" + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>"; }).join("");
      var ok = B.service && B.date && B.time;
      send.classList.toggle("is-off", !ok);
      send.setAttribute("href", ok ? waLink() : "#");
      if (!ok) send.setAttribute("aria-disabled", "true"); else send.removeAttribute("aria-disabled");
    }
    function waLink() {
      var lines = [
        t("booking.waIntro"),
        t("booking.waService") + ": " + serviceName(B.service),
        t("booking.waDoctor") + ": " + doctorName(B.doctor),
        t("booking.waDate") + ": " + fmtDate(B.date),
        t("booking.waTime") + ": " + fmtTime(B.time),
        t("booking.waName") + ": " + (B.name || "-")
      ];
      return "https://wa.me/" + (C.whatsapp || "") + "?text=" + encodeURIComponent(lines.join("\n"));
    }

    selSvc.addEventListener("change", function () { B.service = selSvc.value; B.doctor = ""; fillDoctors(); });
    selDoc.addEventListener("change", function () { B.doctor = selDoc.value; });
    date.addEventListener("change", function () { B.date = date.value; B.time = ""; fillSlots(); });
    slots.addEventListener("click", function (e) {
      var b = e.target.closest(".slot"); if (!b) return;
      B.time = b.getAttribute("data-time");
      all(".slot", slots).forEach(function (s) { s.classList.toggle("on", s === b); });
    });
    name.addEventListener("input", function () { B.name = name.value.trim(); if (B.step === 4) renderSummary(); });
    next.addEventListener("click", function () {
      if (B.step === 1 && !B.service) { selSvc.focus(); selSvc.style.borderColor = "var(--coral)"; return; }
      if (B.step === 3 && !B.time) { slots.scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      if (B.step < 4) { B.step++; updateSteps(); }
    });
    back.addEventListener("click", function () { if (B.step > 1) { B.step--; updateSteps(); } });
    send.addEventListener("click", function (e) {
      if (!(B.service && B.date && B.time)) { e.preventDefault(); renderSummary(); }
    });

    B.date = firstOpenDay();
    date.value = B.date;
    fillDoctors(); fillSlots(); updateSteps();

    // deep link: contact.html?service=cleaning preselects the service
    var q = new URLSearchParams(location.search).get("service");
    if (q && (T.services.items || []).some(function (s) { return s.id === q; })) {
      B.service = q; selSvc.value = q; fillDoctors();
    }
  }

  /* ---------- reveal on scroll ---------- */
  function reveal() {
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -40px 0px" });
    all(".rv").forEach(function (n) { io.observe(n); });
  }

  /* ---------- boot ---------- */
  function renderAll() {
    header();
    footer();
    setDir();
    applyText(document);
    renderTrust(); renderServices(); renderDoctors(); renderReviews(); renderFaq(); renderAbout(); renderContact();
    initBooking();
    reveal();
  }

  function switchLang() {
    var next = lang === "ar" ? "en" : "ar";
    load(next).then(function (j) {
      lang = next; T = j;
      localStorage.setItem(C.storageKey || "basma-lang", lang);
      renderAll();
      window.scrollTo({ top: window.scrollY });
    }).catch(function (err) { console.error(err); });
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("#langSwitch")) switchLang();
    if (e.target.closest("#burger")) { var n = el("#navLinks"); if (n) n.classList.toggle("open"); }
  });

  load(lang).then(function (j) {
    T = j;
    renderAll();
  }).catch(function (err) {
    console.error("content load failed", err);
    document.body.classList.add("load-error");
  });
})();

/* ================= PRO layer: stagger reveal, count-up, smart triage ================= */
(function () {
  "use strict";
  var C = window.CONFIG || {};
  var RM = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function lang() { return localStorage.getItem(C.storageKey || "basma-lang") || C.defaultLang || "ar"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function toNum(v) {
    return parseFloat(String(v).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[^0-9.]/g, "")) || 0;
  }
  function countUp(el) {
    if (el.__c) return; el.__c = 1;
    var raw = el.textContent.trim();
    var m = raw.match(/^([^0-9٠-٩]*)([0-9٠-٩][0-9٠-٩,.]*)([^0-9]*)$/);
    if (!m) return;
    var pre = m[1], digits = m[2], suf = m[3], target = toNum(digits);
    if (!isFinite(target) || target <= 0) return;
    if (RM) return;
    var dec = (digits.split(".")[1] || "").length, t0 = performance.now(), D = 900;
    function step(now) {
      var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3), v = target * e;
      el.textContent = pre + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-US")) + suf;
      if (k < 1) requestAnimationFrame(step); else el.textContent = raw;
    }
    el.textContent = pre + (dec ? (0).toFixed(dec) : "0") + suf;
    requestAnimationFrame(step);
  }

  /* stagger the rendered lists */
  function stagger() {
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        if (en.target.hasAttribute("data-cnt")) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -30px 0px", threshold: 0.05 });
    Array.prototype.forEach.call(document.querySelectorAll("[data-render], .trust, .docs, .reviews, .faq"), function (h) {
      Array.prototype.forEach.call(h.children, function (ch, i) {
        if (ch.nodeType !== 1 || ch.classList.contains("reveal")) return;
        ch.classList.add("reveal");
        ch.style.setProperty("--d", Math.min(i, 7) * 70 + "ms");
        io.observe(ch);
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll(".trust b, .t b, .stat b"), function (b) {
      b.setAttribute("data-cnt", "");
      io.observe(b);
    });
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (n) { n.classList.add("in"); });
    }, 2000);
  }

  /* complaint -> recommended service */
  function buildTriage(d) {
    var host = document.querySelector("[data-render='services']");
    if (!host || document.getElementById("proTriage")) return;
    var sec = host.closest("section");
    var tr = d && d.triage;
    if (!sec || !tr || !tr.items || !tr.items.length) return;
    var svc = {};
    ((d.services && d.services.items) || []).forEach(function (s) { svc[s.id] = s.name; });
    var wrap = document.createElement("section");
    wrap.className = "section alt";
    wrap.id = "proTriage";
    wrap.innerHTML =
      '<div class="wrap"><div class="pro-tr">' +
      '<div class="pro-tr-hd"><span class="pro-k">' + esc(tr.kicker) + "</span><h2>" + esc(tr.title) + "</h2><p>" + esc(tr.lead) + "</p></div>" +
      '<div class="pro-tr-bd"><div class="pro-tr-pick" id="proTrPick" role="group" aria-label="' + esc(tr.pick) + '"></div>' +
      '<div class="pro-tr-out"><span class="pro-tr-k">' + esc(tr.rec) + '</span><b id="proTrName">—</b><p id="proTrNote">' + esc(tr.idle || "") + "</p>" +
      '<div class="pro-tr-cta"><a class="btn btn-primary" id="proTrGo" href="contact.html"><span>' + esc(tr.cta) + "</span></a>" +
      '<a class="btn btn-wa" id="proTrWa" href="https://wa.me/' + esc(C.whatsapp || "") + '" target="_blank" rel="noopener">' + esc(tr.wa) + "</a></div>" +
      "</div></div></div></div>";
    sec.parentNode.insertBefore(wrap, sec.nextSibling);
    var pick = wrap.querySelector("#proTrPick");
    tr.items.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pro-tr-btn";
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = "<span>" + esc(it.label) + '</span><i aria-hidden="true">+</i>';
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(pick.children, function (x) { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
        b.classList.add("on");
        b.setAttribute("aria-pressed", "true");
        var nm = svc[it.service] || it.label;
        wrap.querySelector("#proTrName").textContent = nm;
        wrap.querySelector("#proTrNote").textContent = it.note || "";
        wrap.querySelector("#proTrGo").setAttribute("href", "contact.html?service=" + encodeURIComponent(it.service));
        wrap.querySelector("#proTrWa").setAttribute("href", "https://wa.me/" + (C.whatsapp || "") + "?text=" + encodeURIComponent((tr.waMsg || "") + " " + it.label + " — " + nm));
      });
      pick.appendChild(b);
    });
    var first = pick.firstChild;
    if (first) first.click();
  }

  function loadTriage() {
    fetch("content/" + lang() + ".json?v=4").then(function (r) { return r.json(); }).then(buildTriage).catch(function () {});
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("#langSwitch")) {
      setTimeout(function () {
        var old = document.getElementById("proTriage");
        if (old) old.parentNode.removeChild(old);
        loadTriage();
      }, 700);
    }
  });

  setTimeout(stagger, 260);
  setTimeout(loadTriage, 520);
  window.addEventListener("load", function () { setTimeout(stagger, 120); });
})();
