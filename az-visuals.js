/* =========================================================
   Arhitectura Zilei — Grafică SVG Circadiană, Embleme,
   Meniu grupat pe 2 familii & Comutator Atelier (B) ↔ Atlas (A)
   ========================================================= */
(function (global) {
  "use strict";

  var LAYOUT_KEY = "az-layout-mode";

  /* ---------- Iconițe fine (16px, stroke 1.7) pentru cele 9 module + controale ---------- */
  var ICONS = {
    rutina: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2.5 12H5M19 12h2.5M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    program: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 9.5h18M8 14h4M8 17.5h7"/></svg>',
    instrumente: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5v3.5l2.4 1.6M9.5 2.5h5M12 2.5v3"/></svg>',
    jurnal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/><path d="M9 7.5h7M9 11.5h5"/></svg>',
    progres: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16"/><rect x="6" y="12" width="3" height="7" rx="1"/><rect x="11" y="8" width="3" height="11" rx="1"/><rect x="16" y="4" width="3" height="15" rx="1"/></svg>',
    somn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 019.5 3.5a8.5 8.5 0 1011 11z"/></svg>',
    repere: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/></svg>',
    traditii: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21c-4.5-3.2-7-6.6-7-10.5A7 7 0 0112 3a7 7 0 017 7.5c0 3.9-2.5 7.3-7 10.5z"/><path d="M12 7v10M9 11.5c1.5 1 4.5 1 6 0"/></svg>',
    stiinta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v5.5L5.2 17.8A2 2 0 007 20.5h10a2 2 0 001.8-2.7L14 8.5V3"/><path d="M7.5 14.5h9"/></svg>',
    layoutAtelier: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16"/></svg>',
    layoutAtlas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9.5h18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    install: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="2.2"/><path d="M12 7v6m0 0l-2.5-2.5M12 13l2.5-2.5M12 18h.01"/></svg>'
  };

  /* ---------- 5 Embleme SVG circadiene dedicate (stil editorial, linie fină) ---------- */
  var EMBLEMS = {
    trezire:
      '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
      '<circle cx="18" cy="18" r="17" fill="currentColor" fill-opacity=".10"/>' +
      '<path d="M7 23.5h22" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M11.5 23.5a6.5 6.5 0 0113 0" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M18 11v3M12 13.5l2 2M24 13.5l-2 2M9.5 19l2.5.8M26.5 19l-2.5.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      '</svg>',
    dimineata:
      '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
      '<circle cx="18" cy="18" r="17" fill="currentColor" fill-opacity=".10"/>' +
      '<circle cx="18" cy="14.5" r="4.5" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M18 7.5v1.8M11.8 10.2l1.3 1.3M24.2 10.2l-1.3 1.3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M8.5 23.5c2.4-2.2 4.8-2.2 7.2 0s4.8 2.2 7.2 0 4.2-2 4.8-1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M10.5 27c2-1.5 4-1.5 6 0s4 1.5 6 0 3-1.2 3.6-.8" stroke="currentColor" stroke-width="1.3" stroke-opacity=".65" stroke-linecap="round"/>' +
      '</svg>',
    zi:
      '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
      '<circle cx="18" cy="18" r="17" fill="currentColor" fill-opacity=".10"/>' +
      '<circle cx="18" cy="18" r="8.5" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.5 2.5"/>' +
      '<circle cx="18" cy="18" r="4.5" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M18 6v3M18 27v3M6 18h3M27 18h3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
      '</svg>',
    seara:
      '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
      '<circle cx="18" cy="18" r="17" fill="currentColor" fill-opacity=".10"/>' +
      '<path d="M7 22h22" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M12.2 22a5.8 5.8 0 0111.6 0" fill="currentColor" fill-opacity=".24" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M10.5 26h15M14 29h8" stroke="currentColor" stroke-width="1.4" stroke-opacity=".7" stroke-linecap="round"/>' +
      '<path d="M18 11.5v3.2m0 0l-2-2m2 2l2-2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
    noapte:
      '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
      '<circle cx="18" cy="18" r="17" fill="currentColor" fill-opacity=".11"/>' +
      '<path d="M23.2 20.6A7.6 7.6 0 0114.4 11a7.6 7.6 0 108.8 9.6z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M24 10.5v3M22.5 12h3M26.5 16v2M25.5 17h2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
      '</svg>'
  };

  var GROUPS = [
    {
      key: "daily",
      label: ["Ziua ta", "Your day"],
      items: [
        { id: "rutina", key: "tabRutina", desc: ["Cele 5 ferestre și pașii de azi", "The 5 windows & today's steps"] },
        { id: "program", key: "tabProgram", desc: ["Mută orele & Google Calendar", "Drag times & Google Calendar"] },
        { id: "instrumente", key: "tabInstrumente", desc: ["Vizualizare, respirație, declarații", "Visualization, breathing, cues"] },
        { id: "jurnal", key: "tabJurnal", desc: ["Intenție, recunoștințe, revizuire", "Intention, gratitude, review"] },
        { id: "progres", key: "tabProgres", desc: ["Serie, 28 zile și copie de siguranță", "Streak, 28 days & backup"] }
      ]
    },
    {
      key: "library",
      label: ["Bibliotecă & Ghiduri", "Library & Guides"],
      items: [
        { id: "somn", key: "tabSomn", desc: ["Calculator, hipnogramă, audit somn", "Calculator, hypnogram, sleep audit"] },
        { id: "repere", key: "tabRepere", desc: ["10 repere Yama & Niyama · ciclu zilnic", "10 Yama & Niyama · daily cycle"] },
        { id: "traditii", key: "tabTraditii", desc: ["Yoga, Ayurveda, Taoism și dosha", "Yoga, Ayurveda, Taoism & dosha"] },
        { id: "stiinta", key: "tabStiinta", desc: ["6 mecanisme + ce e solid vs metaforă", "6 mechanisms + solid vs metaphor"] }
      ]
    }
  ];

  var BRAIN_STATE = {
    trezire: ["Theta · fereastră de scriere", "Theta · writing window"],
    dimineata: ["Alfa · calibrare & intenție", "Alpha · calibration & intent"],
    zi: ["Beta · execuție profundă", "Beta · deep execution"],
    seara: ["Tranziție · închidere bucle", "Transition · closing loops"],
    noapte: ["Theta → Delta · consolidare", "Theta → Delta · consolidation"]
  };

  var SOMN_TOC = [
    {
      group: ["Instrumente rapide", "Quick tools"],
      links: [
        { id: "sl-sec-calc", label: ["Calculator culcare", "Bedtime calculator"] },
        { id: "sl-sec-audit", label: ["Audit 16 factori", "16-factor audit"] },
        { id: "sl-sec-chrono", label: ["Cronotip", "Chronotype"] },
        { id: "sl-sec-diary", label: ["Jurnal de somn", "Sleep diary"] }
      ]
    },
    {
      group: ["Ghid & protocoale", "Guide & protocols"],
      links: [
        { id: "sl-sec-night", label: ["Harta nopții", "Night map"] },
        { id: "sl-sec-proc", label: ["2 procese", "2 processes"] },
        { id: "sl-sec-proto", label: ["Treaz la 3 AM", "Awake at 3 AM"] },
        { id: "sl-sec-myths", label: ["8 mituri", "8 myths"] },
        { id: "sl-sec-supp", label: ["Suplimente", "Supplements"] },
        { id: "sl-sec-red", label: ["Semnale alarmă", "Red flags"] }
      ]
    }
  ];

  function getLayoutMode() {
    try {
      var saved = global.localStorage.getItem(LAYOUT_KEY);
      if (saved === "atlas" || saved === "atelier") return saved;
    } catch (e) {}
    return "atelier"; // Implicit: Direcția B (Atelier cu bară laterală)
  }

  function setLayoutMode(mode) {
    var m = mode === "atlas" ? "atlas" : "atelier";
    document.documentElement.setAttribute("data-layout", m);
    try { global.localStorage.setItem(LAYOUT_KEY, m); } catch (e) {}
    return m;
  }

  /* ---------- Cadran Solar Circadian 24h SVG (Mecanica 1) ---------- */
  function polarToCart(cx, cy, r, angleDeg) {
    var rad = (angleDeg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function arcPath(cx, cy, r, startDeg, endDeg) {
    var span = endDeg - startDeg;
    if (span >= 359.5) span = 359.5;
    var s = polarToCart(cx, cy, r, startDeg);
    var e = polarToCart(cx, cy, r, startDeg + span);
    var large = span > 180 ? 1 : 0;
    return "M " + s.x.toFixed(2) + " " + s.y.toFixed(2) +
           " A " + r + " " + r + " 0 " + large + " 1 " + e.x.toFixed(2) + " " + e.y.toFixed(2);
  }

  function renderSolarDial(container, opts) {
    if (!container || !opts) return;
    var L = opts.lang === "en" ? 1 : 0;
    var blocks = opts.blocks || [];
    var win = opts.windows;
    var base = win ? win.baseStartH : 5;
    var hourNow = opts.hourNow;
    var nowBlockId = opts.nowBlockId;
    var selectedId = opts.selectedId;
    var onSelect = opts.onSelect;

    var cx = 140, cy = 140, rArc = 104;
    // Ora 00:00 jos (180°), 06:00 stânga (270°), 12:00 sus (0°/360°), 18:00 dreapta (90°)
    function hourToDeg(h) {
      return (((h % 24) + 24) % 24) * 15 + 180;
    }

    var svg = [];
    svg.push('<svg class="az-dial-svg" viewBox="0 0 280 280" role="img" aria-label="' + (L ? "24-hour circadian solar dial" : "Cadran solar circadian 24h") + '">');
    // Inel exterior subtil + diviziuni orare
    svg.push('<circle cx="140" cy="140" r="122" fill="none" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 4"/>');
    svg.push('<circle cx="140" cy="140" r="84" fill="var(--surface)" stroke="var(--line)" stroke-width="1"/>');

    // Repere cardinale orare: 12:00 sus, 18:00 dreapta, 00:00 jos, 06:00 stânga
    [[0, "00"], [6, "06"], [12, "12"], [18, "18"]].forEach(function (pair) {
      var pt = polarToCart(cx, cy, 130, hourToDeg(pair[0]));
      svg.push('<text x="' + pt.x.toFixed(1) + '" y="' + (pt.y + 3.5).toFixed(1) + '" text-anchor="middle" class="az-dial-tick">' + pair[1] + '</text>');
    });

    // Cele 5 segmente ale zilei
    blocks.forEach(function (b) {
      var bw = (win && win.blocks[b.id]) ? win.blocks[b.id] : { h: b.h };
      var a0 = hourToDeg(bw.h[0]);
      var spanH = bw.h[1] - bw.h[0];
      var aSpan = Math.max(12, spanH * 15 - 2.6);
      var isSel = b.id === selectedId;
      var dPath = arcPath(cx, cy, rArc, a0 + 1.3, a0 + 1.3 + aSpan);
      svg.push(
        '<path class="az-dial-seg' + (isSel ? ' active' : '') + '" data-b="' + b.id + '" d="' + dPath + '"' +
        ' fill="none" stroke="var(--c-' + b.id + ')" stroke-width="' + (isSel ? 22 : 16) + '" stroke-linecap="butt"' +
        ' stroke-opacity="' + (isSel ? '.95' : '.42') + '" tabindex="0" role="button" aria-label="' + opts.blockName(b) + '"/>'
      );
    });

    // Marker live Soare / Lună la ora curentă
    var nowDeg = hourToDeg(hourNow);
    var pInner = polarToCart(cx, cy, 85, nowDeg);
    var pDot = polarToCart(cx, cy, rArc, nowDeg);
    svg.push('<line x1="' + pInner.x.toFixed(1) + '" y1="' + pInner.y.toFixed(1) + '" x2="' + pDot.x.toFixed(1) + '" y2="' + pDot.y.toFixed(1) + '" stroke="var(--ink)" stroke-width="1.6" stroke-linecap="round"/>');
    svg.push('<circle cx="' + pDot.x.toFixed(1) + '" cy="' + pDot.y.toFixed(1) + '" r="8.5" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.2"/>');
    svg.push('<circle cx="' + pDot.x.toFixed(1) + '" cy="' + pDot.y.toFixed(1) + '" r="3.6" fill="var(--c-' + nowBlockId + ')"/>');

    // Centrul cadranului: ora curentă, fereastra selectată și starea creierului
    var nd = new Date();
    var hh = String(nd.getHours()).padStart(2, "0") + ":" + String(nd.getMinutes()).padStart(2, "0");
    var selBlock = blocks.find(function (x) { return x.id === selectedId; }) || blocks[0];
    var nowBadge = selectedId === nowBlockId ? (L ? "NOW · " + hh : "ACUM · " + hh) : (L ? "WINDOW · " + hh : "FEREASTRĂ · " + hh);

    svg.push('<text x="140" y="114" text-anchor="middle" class="az-dial-kicker">' + nowBadge + '</text>');
    svg.push('<text x="140" y="143" text-anchor="middle" class="az-dial-name">' + opts.blockName(selBlock) + '</text>');
    svg.push('<text x="140" y="164" text-anchor="middle" class="az-dial-time">' + ((win && win.blocks[selBlock.id]) ? win.blocks[selBlock.id].time : selBlock.time) + '</text>');
    svg.push('</svg>');

    var brainTxt = (BRAIN_STATE[selectedId] || BRAIN_STATE.zi)[L];
    container.innerHTML =
      '<div class="az-dial-card">' +
        svg.join("") +
        '<div class="az-dial-foot">' +
          '<span class="az-dial-brain" style="--bc:var(--c-' + selectedId + ')"><i></i>' + brainTxt + '</span>' +
          '<span class="az-dial-hint">' + (L ? "Click any arc segment to jump" : "Apasă pe orice segment ca să sari la fereastră") + '</span>' +
        '</div>' +
      '</div>';

    container.querySelectorAll(".az-dial-seg").forEach(function (el) {
      el.addEventListener("click", function () { if (onSelect) onSelect(el.dataset.b); });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (onSelect) onSelect(el.dataset.b); }
      });
    });
  }

  /* ---------- 5 Carduri-Tab Circadiene Ilustrate (înlocuiesc bara strivită + rail-ul duplicat) ---------- */
  function renderWindowStrip(container, opts) {
    if (!container || !opts) return;
    var L = opts.lang === "en" ? 1 : 0;
    var blocks = opts.blocks || [];
    var win = opts.windows;
    container.innerHTML = "";

    blocks.forEach(function (b, idx) {
      var stats = opts.blockStats(b);
      var timeStr = (win && win.blocks[b.id]) ? win.blocks[b.id].time : b.time;
      var isNow = b.id === opts.nowBlockId;
      var isSel = b.id === opts.selectedId;

      var card = document.createElement("button");
      card.type = "button";
      card.className = "az-wcard" + (isSel ? " active" : "") + (isNow ? " is-now" : "");
      card.dataset.b = b.id;
      card.setAttribute("aria-current", isSel ? "true" : "false");
      card.style.setProperty("--wc", "var(--c-" + b.id + ")");

      var pct = stats.tot ? Math.round((stats.done / stats.tot) * 100) : 0;
      card.innerHTML =
        '<div class="az-wcard-top">' +
          '<span class="az-wcard-emb">' + (EMBLEMS[b.id] || "") + '</span>' +
          (isNow ? '<span class="az-wcard-now">' + (L ? "NOW" : "ACUM") + '</span>' : '<span class="az-wcard-idx">0' + (idx + 1) + '</span>') +
        '</div>' +
        '<div class="az-wcard-name"></div>' +
        '<div class="az-wcard-meta">' +
          '<span class="mono">' + timeStr + '</span>' +
          '<span class="mono az-wcard-cnt">' + stats.done + '/' + stats.tot + '</span>' +
        '</div>' +
        '<div class="az-wcard-bar"><i style="width:' + pct + '%"></i></div>';

      card.querySelector(".az-wcard-name").textContent = opts.blockName(b);
      card.onclick = function () { if (opts.onSelect) opts.onSelect(b.id); };
      container.appendChild(card);
    });
  }

  /* ---------- Card Progres Azi (pentru panoul „Azi”) ---------- */
  function renderTodayProgress(container, opts) {
    if (!container || !opts) return;
    var L = opts.lang === "en" ? 1 : 0;
    var done = opts.done || 0;
    var tot = opts.tot || 26;
    var pct = tot ? Math.round((done / tot) * 100) : 0;
    var st = opts.streak || 0;
    var circ = 2 * Math.PI * 24;
    var offset = circ * (1 - pct / 100);

    container.innerHTML =
      '<div class="az-prog-ring-wrap">' +
        '<svg viewBox="0 0 60 60" class="az-prog-ring" aria-hidden="true">' +
          '<circle cx="30" cy="30" r="24" fill="none" stroke="var(--surface-2)" stroke-width="5"/>' +
          '<circle cx="30" cy="30" r="24" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"' +
            ' stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '" transform="rotate(-90 30 30)"/>' +
          '<text x="30" y="34" text-anchor="middle" class="az-prog-pct">' + pct + '%</text>' +
        '</svg>' +
        '<div class="az-prog-info">' +
          '<p class="eyebrow">' + (L ? "Today's progress" : "Progresul de azi") + '</p>' +
          '<b>' + done + ' / ' + tot + ' ' + (L ? "steps checked" : "pași bifați") + '</b>' +
          '<span>' + (L ? (st + " day streak · 40% target") : (st + " zile la rând · prag 40%")) + '</span>' +
        '</div>' +
      '</div>';
  }

  /* ---------- Cuprins rapid pentru secțiunea Somn ---------- */
  function renderSomnToc(container, lang) {
    if (!container) return;
    var L = lang === "en" ? 1 : 0;
    container.innerHTML = "";
    SOMN_TOC.forEach(function (grp) {
      var box = document.createElement("div");
      box.className = "az-toc-group";
      var lab = document.createElement("span");
      lab.className = "az-toc-lab";
      lab.textContent = grp.group[L];
      box.appendChild(lab);
      var pills = document.createElement("div");
      pills.className = "az-toc-pills";
      grp.links.forEach(function (lk) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "az-toc-pill";
        b.textContent = lk.label[L];
        b.onclick = function () {
          var target = document.getElementById(lk.id);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        };
        pills.appendChild(b);
      });
      box.appendChild(pills);
      container.appendChild(box);
    });
  }

  /* ---------- Dual Shell: Sidebar (Atelier B) + Topbar grupat (Atlas A) + Bottom Nav & Drawer (Mobil) ---------- */
  function mountShell(opts) {
    var mode = setLayoutMode(getLayoutMode());
    var drawerOpen = false;

    // 1. Sidebar fix stânga (vizibil în modul Atelier B pe desktop >= 1024px)
    var sidebar = document.getElementById("azSidebar");
    if (!sidebar) {
      sidebar = document.createElement("aside");
      sidebar.id = "azSidebar";
      sidebar.className = "az-sidebar";
      sidebar.setAttribute("aria-label", "Navigation");
      document.body.insertBefore(sidebar, document.body.firstChild);
    }

    // 2. Bară fixă jos pe mobil (< 1024px)
    var mobNav = document.getElementById("azMobNav");
    if (!mobNav) {
      mobNav = document.createElement("nav");
      mobNav.id = "azMobNav";
      mobNav.className = "az-mobnav";
      mobNav.setAttribute("aria-label", "Mobile navigation");
      document.body.appendChild(mobNav);
    }

    // 3. Sertar complet grupat pe mobil
    var drawerBg = document.getElementById("azDrawerBg");
    if (!drawerBg) {
      drawerBg = document.createElement("div");
      drawerBg.id = "azDrawerBg";
      drawerBg.className = "az-drawer-bg";
      drawerBg.hidden = true;
      drawerBg.addEventListener("click", function (e) {
        if (e.target === drawerBg) closeDrawer();
      });
      document.body.appendChild(drawerBg);
    }

    function openDrawer() {
      drawerOpen = true;
      drawerBg.hidden = false;
      renderDrawer();
    }
    function closeDrawer() {
      drawerOpen = false;
      drawerBg.hidden = true;
    }

    function switchLayout(targetMode) {
      var next = targetMode === "atlas" ? "atlas" : "atelier";
      if (next === mode) return;
      mode = setLayoutMode(next);
      render();
      if (opts.onLayoutChange) opts.onLayoutChange(mode);
      if (opts.toast) {
        var L = opts.getLang() === "en" ? 1 : 0;
        opts.toast(mode === "atelier"
          ? (L ? "Variant B · Atelier (sidebar layout)" : "Varianta B · Atelier (bară laterală)")
          : (L ? "Variant A · Atlas (top menu & bands)" : "Varianta A · Atlas (meniu sus & benzi)"));
      }
    }

    function toggleLayout() {
      switchLayout(mode === "atelier" ? "atlas" : "atelier");
    }

    function renderLayoutToggleBtn(compact) {
      var L = opts.getLang() === "en" ? 1 : 0;
      var box = document.createElement("div");
      box.className = compact ? "az-ab-switch compact" : "az-ab-switch";
      box.dataset.layoutToggle = "1";
      box.setAttribute("role", "group");
      box.setAttribute("aria-label", L ? "Switch between Variant A (Atlas) and Variant B (Atelier)" : "Schimbă între Varianta A (Atlas) și Varianta B (Atelier)");

      var bA = document.createElement("button");
      bA.type = "button";
      bA.className = "az-ab-opt" + (mode === "atlas" ? " active" : "");
      bA.dataset.mode = "atlas";
      bA.setAttribute("aria-pressed", mode === "atlas" ? "true" : "false");
      bA.title = L ? "Variant A · Atlas (top menu & 2-column editorial bands)" : "Varianta A · Atlas (meniu sus & pași pe 2 coloane)";
      bA.innerHTML = '<b>A</b><span class="az-ab-name"> · Atlas</span>';
      bA.onclick = function () { switchLayout("atlas"); };

      var bB = document.createElement("button");
      bB.type = "button";
      bB.className = "az-ab-opt" + (mode === "atelier" ? " active" : "");
      bB.dataset.mode = "atelier";
      bB.setAttribute("aria-pressed", mode === "atelier" ? "true" : "false");
      bB.title = L ? "Variant B · Atelier (left sidebar workspace)" : "Varianta B · Atelier (bară laterală stânga)";
      bB.innerHTML = '<b>B</b><span class="az-ab-name"> · Atelier</span>';
      bB.onclick = function () { switchLayout("atelier"); };

      box.appendChild(bA);
      box.appendChild(bB);
      return box;
    }

    function renderSidebar() {
      var L = opts.getLang() === "en" ? 1 : 0;
      var curView = opts.getView();
      var dayDone = opts.getTodayDone ? opts.getTodayDone() : 0;
      var dayTot = opts.getTodayTot ? opts.getTodayTot() : 26;
      var st = opts.getStreak ? opts.getStreak() : 0;

      sidebar.innerHTML = "";

      // Brand header
      var head = document.createElement("div");
      head.className = "az-sb-head";
      head.innerHTML =
        '<div class="az-sb-brand"><span class="dot"></span><div><b>Arhitectura Zilei</b><small>' +
        (L ? "Circadian protocol" : "Protocol circadian") +
        '</small></div></div>';
      sidebar.appendChild(head);

      // Cele 2 grupuri de navigație
      var nav = document.createElement("nav");
      nav.className = "az-sb-nav";
      nav.setAttribute("role", "tablist");

      GROUPS.forEach(function (grp) {
        var sec = document.createElement("div");
        sec.className = "az-sb-group";
        var gl = document.createElement("div");
        gl.className = "az-sb-glabel";
        gl.textContent = grp.label[L];
        sec.appendChild(gl);

        grp.items.forEach(function (item) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "az-sb-item" + (curView === item.id ? " active" : "");
          b.dataset.v = item.id;
          b.setAttribute("role", "tab");
          b.setAttribute("aria-selected", curView === item.id ? "true" : "false");
          var badge = item.id === "rutina" ? '<span class="az-sb-badge mono">' + dayDone + '/' + dayTot + '</span>' : "";
          b.innerHTML = '<span class="az-sb-ico">' + (ICONS[item.id] || "") + '</span><span class="az-sb-txt">' + opts.tr(item.key) + '</span>' + badge;
          b.onclick = function () { opts.setView(item.id); };
          sec.appendChild(b);
        });
        nav.appendChild(sec);
      });
      sidebar.appendChild(nav);

      // Bottom utility dock compact (Streak + Instalare aplicație — Temă, RO/EN, Audio, Google și Layout stau mereu sus în bara de lucru)
      var dock = document.createElement("div");
      dock.className = "az-sb-dock";

      // Streak clar cu etichetă completă
      var streakCard = document.createElement("div");
      streakCard.className = "az-sb-streak";
      streakCard.innerHTML =
        '<div><span class="mono az-sb-snum">' + st + '</span><span class="az-sb-slab">' + (L ? "day streak" : "zile la rând") + '</span></div>' +
        '<span class="mono az-sb-spct">' + (dayTot ? Math.round((dayDone / dayTot) * 100) : 0) + '% ' + (L ? "today" : "azi") + '</span>';
      dock.appendChild(streakCard);

      var instBtn = document.createElement("button");
      instBtn.type = "button";
      instBtn.className = "az-sb-install az-sb-install-full";
      instBtn.innerHTML = ICONS.install + '<span>' + (L ? "Install app" : "Instalează aplicația") + '</span>';
      instBtn.title = L ? "Install app on phone or desktop" : "Instalează aplicația pe telefon sau desktop";
      instBtn.onclick = function () { if (global.azTriggerPwaInstall) global.azTriggerPwaInstall(); };
      dock.appendChild(instBtn);

      sidebar.appendChild(dock);
    }

    function renderTopbarGrouped() {
      var L = opts.getLang() === "en" ? 1 : 0;
      var curView = opts.getView();
      var tabsEl = document.getElementById("tabs");
      if (tabsEl) {
        tabsEl.innerHTML = "";
        GROUPS.forEach(function (grp, gi) {
          if (gi > 0) {
            var sep = document.createElement("span");
            sep.className = "az-tabs-sep";
            sep.setAttribute("aria-hidden", "true");
            tabsEl.appendChild(sep);
          }
          var gWrap = document.createElement("div");
          gWrap.className = "az-tabs-grp az-tabs-grp-" + grp.key;
          grp.items.forEach(function (item) {
            var b = document.createElement("button");
            b.type = "button";
            b.className = "tab";
            b.dataset.v = item.id;
            b.setAttribute("role", "tab");
            b.setAttribute("aria-selected", curView === item.id ? "true" : "false");
            b.innerHTML = '<span class="az-tab-ico">' + (ICONS[item.id] || "") + '</span><span>' + opts.tr(item.key) + '</span>';
            b.onclick = function () { opts.setView(item.id); };
            gWrap.appendChild(b);
          });
          tabsEl.appendChild(gWrap);
        });
      }

      // Slot dedicat Audio Theta / Alpha (mereu vizibil în bara de sus pe orice lățime și aspect)
      var topIn = document.querySelector(".topbar .topbar-in");
      var tools = document.querySelector(".topbar .tools-right");
      if (topIn && tools) {
        var audSlot = document.getElementById("azAudioTop");
        if (!audSlot) {
          audSlot = document.createElement("div");
          audSlot.id = "azAudioTop";
          audSlot.className = "az-audio-top";
          topIn.insertBefore(audSlot, tools);
        }
        if (global.AZAudio && global.AZAudio.mountTopControl) {
          global.AZAudio.mountTopControl(audSlot, {
            getLang: opts.getLang,
            toast: opts.toast
          });
        }
      }

      // Adăugăm comutatorul clar A (Atlas) | B (Atelier) + butonul Meniu mobil în topbar
      if (tools) {
        var oldTog = tools.querySelector(".az-ab-switch, .az-layout-btn");
        if (oldTog) oldTog.remove();
        var tog = renderLayoutToggleBtn(true);
        var thEl = document.getElementById("themeBtn");
        if (thEl) tools.insertBefore(tog, thEl);
        else tools.appendChild(tog);

        var oldMobMenu = tools.querySelector(".az-mob-menu-btn");
        if (!oldMobMenu) {
          var mb = document.createElement("button");
          mb.type = "button";
          mb.className = "iconbtn az-mob-menu-btn";
          mb.setAttribute("aria-label", L ? "Open full menu" : "Deschide meniul complet");
          mb.innerHTML = ICONS.menu;
          mb.onclick = openDrawer;
          tools.appendChild(mb);
        } else {
          oldMobMenu.setAttribute("aria-label", L ? "Open full menu" : "Deschide meniul complet");
        }
      }
    }

    function renderMobNav() {
      var L = opts.getLang() === "en" ? 1 : 0;
      var curView = opts.getView();
      var mainFour = [
        { id: "rutina", key: "tabRutina" },
        { id: "program", key: "tabProgram" },
        { id: "instrumente", key: "tabInstrumente" },
        { id: "jurnal", key: "tabJurnal" }
      ];
      mobNav.innerHTML = "";
      mainFour.forEach(function (item) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "az-mb-btn" + (curView === item.id ? " active" : "");
        b.dataset.v = item.id;
        b.innerHTML = (ICONS[item.id] || "") + '<span>' + opts.tr(item.key) + '</span>';
        b.onclick = function () { closeDrawer(); opts.setView(item.id); };
        mobNav.appendChild(b);
      });

      var moreInOther = ["progres", "somn", "repere", "traditii", "stiinta"].indexOf(curView) >= 0;
      var bMenu = document.createElement("button");
      bMenu.type = "button";
      bMenu.className = "az-mb-btn" + (drawerOpen || moreInOther ? " active" : "");
      bMenu.innerHTML = ICONS.menu + '<span>' + (L ? "Menu" : "Meniu") + '</span>';
      bMenu.onclick = function () { if (drawerOpen) closeDrawer(); else openDrawer(); };
      mobNav.appendChild(bMenu);
    }

    function renderDrawer() {
      if (drawerBg.hidden) return;
      var L = opts.getLang() === "en" ? 1 : 0;
      var curView = opts.getView();
      var st = opts.getStreak ? opts.getStreak() : 0;
      var dayDone = opts.getTodayDone ? opts.getTodayDone() : 0;
      var dayTot = opts.getTodayTot ? opts.getTodayTot() : 26;
      var langCode = opts.getLang();

      drawerBg.innerHTML = "";
      var sheet = document.createElement("div");
      sheet.className = "az-drawer";
      sheet.setAttribute("role", "dialog");
      sheet.setAttribute("aria-modal", "true");
      sheet.setAttribute("aria-label", L ? "Application menu" : "Meniul aplicației");

      var hd = document.createElement("div");
      hd.className = "az-dr-head";
      hd.innerHTML =
        '<div><b>Arhitectura Zilei</b><span>' + st + ' ' + (L ? "day streak" : "zile la rând") + ' · ' + dayDone + '/' + dayTot + ' ' + (L ? "today" : "azi") + '</span></div>' +
        '<button type="button" class="az-dr-close" aria-label="' + (L ? "Close" : "Închide") + '">×</button>';
      hd.querySelector(".az-dr-close").onclick = closeDrawer;
      sheet.appendChild(hd);

      GROUPS.forEach(function (grp) {
        var gl = document.createElement("div");
        gl.className = "az-dr-glabel";
        gl.textContent = grp.label[L];
        sheet.appendChild(gl);

        var grid = document.createElement("div");
        grid.className = "az-dr-list";
        grp.items.forEach(function (item) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "az-dr-item" + (curView === item.id ? " active" : "");
          b.innerHTML =
            '<span class="az-dr-ico">' + (ICONS[item.id] || "") + '</span>' +
            '<div><b>' + opts.tr(item.key) + '</b><small>' + item.desc[L] + '</small></div>';
          b.onclick = function () { closeDrawer(); opts.setView(item.id); };
          grid.appendChild(b);
        });
        sheet.appendChild(grid);
      });

      var ft = document.createElement("div");
      ft.className = "az-dr-foot";
      var abWrap = document.createElement("div");
      abWrap.className = "az-dr-abrow";
      abWrap.innerHTML = '<span>' + (L ? "Layout" : "Aspect") + '</span>';
      abWrap.appendChild(renderLayoutToggleBtn(false));
      ft.appendChild(abWrap);

      var thBtn = document.createElement("button");
      thBtn.type = "button";
      thBtn.className = "btn ghost";
      var mainTh = document.getElementById("themeBtn");
      thBtn.textContent = L ? "Switch theme" : "Schimbă tema";
      thBtn.onclick = function () { if (mainTh) mainTh.click(); renderDrawer(); };
      ft.appendChild(thBtn);

      var langA = document.createElement("a");
      langA.className = "btn ghost";
      langA.href = langCode === "en" ? "/" : "/en/";
      langA.textContent = langCode === "en" ? "Română (RO)" : "English (EN)";
      ft.appendChild(langA);

      var inst = document.createElement("button");
      inst.type = "button";
      inst.className = "btn primary";
      inst.innerHTML = ICONS.install + ' <span>' + (L ? "Install app" : "Instalează aplicația") + '</span>';
      inst.onclick = function () { closeDrawer(); if (global.azTriggerPwaInstall) global.azTriggerPwaInstall(); };
      ft.appendChild(inst);

      sheet.appendChild(ft);
      drawerBg.appendChild(sheet);
    }

    global.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawerOpen) closeDrawer();
    });

    function render() {
      renderTopbarGrouped();
      renderSidebar();
      renderMobNav();
      if (drawerOpen) renderDrawer();
    }

    render();
    return {
      render: render,
      getMode: function () { return mode; },
      setMode: function (m) { mode = setLayoutMode(m); render(); },
      toggleMode: toggleLayout
    };
  }

  global.AZVisuals = {
    ICONS: ICONS,
    EMBLEMS: EMBLEMS,
    GROUPS: GROUPS,
    renderSolarDial: renderSolarDial,
    renderWindowStrip: renderWindowStrip,
    renderTodayProgress: renderTodayProgress,
    renderSomnToc: renderSomnToc,
    mountShell: mountShell,
    getLayoutMode: getLayoutMode,
    setLayoutMode: setLayoutMode
  };
})(window);
