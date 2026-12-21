/* =========================================================
   Arhitectura Zilei — Model de Program Zilnic, Editor Vizual
   Interactiv (bife + drag/resize mouse & touch) și Generator .ics
   ========================================================= */
(function (global) {
  "use strict";

  var ALL_DAYS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
  var WEEKDAYS = ["MO", "TU", "WE", "TH", "FR"];
  var WEEKEND = ["SA", "SU"];
  var VALID_BLOCKS = ["trezire", "dimineata", "zi", "seara", "noapte", "personal"];
  var PX_PER_MIN = 2.8; // 168 px / oră — blocurile consecutive de 10-15 min au 100% lățime, 0 trunchiere
  var MIN_VISUAL_MIN = 10; // ~28 px înălțime minimă — 0 suprapuneri și 0 coloane strivite pe blocuri consecutive
  var MIN_DUR = 5;
  var MAX_MIN = 1439; // 23:59 (niciodată 24:00, invalid în Google Calendar și input[type="time"])

  var BLOCK_META = {
    trezire: { c: "var(--c-trezire)", n: ["Trezire", "Waking"] },
    dimineata: { c: "var(--c-dimineata)", n: ["Dimineața", "Morning"] },
    zi: { c: "var(--c-zi)", n: ["Ziua", "Daytime"] },
    seara: { c: "var(--c-seara)", n: ["Seara", "Evening"] },
    noapte: { c: "var(--c-noapte)", n: ["Noaptea", "Night"] },
    personal: { c: "var(--c-personal)", n: ["Personal", "Personal"] }
  };

  // Cele 17 repere circadiane neutre (potrivite pentru orice utilizator, orele se recalculează dinamic)
  var DEFAULT_TEMPLATES = [
    {
      id: "trezire", block: "trezire", off: 0, dur: 10, alarms: [0], days: ALL_DAYS,
      t: ["Trezire · intenție + apă", "Wake · intention + water"],
      d: [
        "Rămâi 60 de secunde cu ochii închiși și formulează clar intenția zilei.\n\nApoi 400–500 ml de apă cu un vârf de sare și puțină lămâie, înainte de orice altceva. Telefonul rămâne închis până termini blocul de dimineață.",
        "Stay 60 seconds with your eyes closed and state the day's intention once, clearly.\n\nThen 400–500 ml of water with a pinch of salt and a little lemon, before anything else. Keep the phone off until the morning block is done."
      ]
    },
    {
      id: "lumina", block: "trezire", off: 10, dur: 15, alarms: [0], days: ALL_DAYS,
      t: ["Lumină naturală · 10–15 min afară", "Natural light · 10–15 min outdoors"],
      d: [
        "Afară, fără ochelari de soare și fără geam între tine și cer (înnorat: 15–20 min).\n\nDeclanșează pulsul natural de cortizol și pornește cronometrul circadian de ~16 ore până la melatonină.",
        "Outdoors, no sunglasses, no window between you and the sky (overcast: 15–20 min).\n\nTriggers the morning cortisol pulse and starts the ~16-hour circadian timer to melatonin."
      ]
    },
    {
      id: "yoga", block: "dimineata", off: 30, dur: 75, alarms: [5, 0], days: ALL_DAYS,
      t: ["Practică de dimineață · Yoga / mobilitate", "Morning practice · Yoga / mobility"],
      d: [
        "Asana / mobilitate fizică: pregătește corpul să stea liniștit și scoate creierul din inerție înainte de respirație și vizualizare.\n\nPoți ajusta durata sau ora exact cum se potrivește programului tău.",
        "Asana / physical mobility: prepares the body to sit still and lifts the brain out of inertia before breathing and visualization.\n\nAdjust the duration or start time to match your schedule."
      ]
    },
    {
      id: "respiratie", block: "dimineata", off: 105, dur: 10, alarms: [0], days: ALL_DAYS,
      t: ["Respirație de coerență · 10 min", "Coherence breathing · 10 min"],
      d: [
        "Inspiră pe nas 4 timpi, expiră lung pe gură 6 timpi (~5,5 respirații/min), sau nadi shodhana.\n\nActivează ramura vagală și aduce mintea în calm-alert înainte de vizualizare. Cronometru: arhitecturazilei.ro",
        "Inhale through the nose for 4, exhale through the mouth for 6 (~5.5 breaths/min), or nadi shodhana.\n\nEngages the vagus nerve and shifts the mind into calm-alert before visualization. Timer: arhitecturazilei.ro/en/"
      ]
    },
    {
      id: "vizualizare", block: "dimineata", off: 115, dur: 15, alarms: [0], days: ALL_DAYS,
      t: ["Vizualizare · protocolul în 6 pași", "Visualization · 6-step protocol"],
      d: [
        "1 Coborâre · 2 Ancorarea scenei · 3 Saturație senzorială · 4 Emoția dinaintea faptului · 5 Primul pas fizic · 6 Eliberare.\n\nGhidaj cu cronometru: arhitecturazilei.ro",
        "1 Descent · 2 Anchoring the scene · 3 Sensory saturation · 4 Emotion before the fact · 5 First physical step · 6 Release.\n\nGuided timer: arhitecturazilei.ro/en/"
      ]
    },
    {
      id: "cafea", block: "dimineata", off: 150, dur: 30, alarms: [0], days: ALL_DAYS,
      t: ["Mic dejun și prima cafea", "Breakfast and first coffee"],
      d: [
        "Prima cafea după pragul de 90–120 de minute de la trezire, când vârful natural de cortizol a trecut — evită căderea de energie de după-amiază.",
        "First coffee after the 90–120 minute mark since waking, once the natural cortisol peak has passed — avoids the afternoon crash."
      ]
    },
    {
      id: "jurnal", block: "dimineata", off: 180, dur: 15, alarms: [0], days: ALL_DAYS,
      t: ["Jurnal · intenție, recunoștințe, sarcina zilei", "Journal · intention, gratitudes, key task"],
      d: [
        "Scrie intenția zilei la prezent, trei recunoștințe concrete și o singură sarcină cea mai importantă. Citește declarațiile cu voce tare și încheie cu „imediat ce ___, fac ___”.",
        "Write the day's intention in present tense, three concrete gratitudes, and one single most important task. Read your declarations out loud and close with 'as soon as ___, I do ___'."
      ]
    },
    {
      id: "focus1", block: "zi", off: 210, dur: 90, alarms: [5, 0], days: WEEKDAYS, focus: true,
      t: ["Bloc de focalizare 1 · sarcina cea mai grea", "Focus block 1 · hardest task"],
      d: [
        "Telefonul în altă cameră, o singură fereastră deschisă. Ciclu complet de 90 de minute pentru cea mai importantă muncă a zilei.",
        "Phone in another room, one window open. Full 90-minute ultradian cycle dedicated to the day's most important work."
      ]
    },
    {
      id: "pauza", block: "zi", off: 300, dur: 15, alarms: [0], days: WEEKDAYS, focus: true,
      t: ["Pauză reală · fără ecran, privire în depărtare", "Real break · no screen, panoramic gaze"],
      d: [
        "Ridică-te, privește în depărtare (vedere panoramică) și fă 2–3 suspine fiziologice dacă simți tensiune.",
        "Stand up, look into the distance (panoramic vision), and take 2–3 physiological sighs if you feel tension."
      ]
    },
    {
      id: "focus2", block: "zi", off: 315, dur: 90, alarms: [0], days: WEEKDAYS, focus: true,
      t: ["Bloc de focalizare 2", "Focus block 2"],
      d: [
        "Al doilea ciclu de 90 de minute cât cortizolul și atenția sunt încă sus. A doua sarcină ca dificultate, nu inboxul.",
        "Second 90-minute cycle while focus capacity is still high. Second hardest task, not email."
      ]
    },
    {
      id: "masa", block: "zi", off: 420, dur: 45, alarms: [0], days: ALL_DAYS,
      t: ["Masa principală a zilei", "Main meal of the day"],
      d: [
        "Cea mai consistentă masă la mijlocul zilei, când sensibilitatea la insulină și focul digestiv (agni) sunt la vârf.",
        "The most substantial meal around midday, when insulin sensitivity and digestive capacity (agni) peak."
      ]
    },
    {
      id: "nsdr", block: "zi", off: 510, dur: 20, alarms: [0], days: ALL_DAYS,
      t: ["Odihnă profundă fără somn (NSDR) · 20 min", "Non-sleep deep rest (NSDR) · 20 min"],
      d: [
        "Întins, ochii închiși, fără să adormi. Reface capacitatea de concentrare și dopamina striatală fără să scadă presiunea de somn de noapte.",
        "Lying down, eyes closed, without falling asleep. Restores learning capacity and striatal dopamine without spending night sleep pressure."
      ]
    },
    {
      id: "miscare", block: "zi", off: 690, dur: 45, alarms: [10, 0], days: ALL_DAYS,
      t: ["Mișcare aerobă · 30–45 min", "Aerobic movement · 30–45 min"],
      d: [
        "Efort moderat-susținut (mers alert, alergare, bicicletă, antrenament) care crește BDNF și neuroplasticitatea. Nu în ultimele 2 ore înainte de culcare.",
        "Moderate sustained effort (brisk walk, run, cycling, training) that raises BDNF and neuroplasticity. Avoid in the last 2 hours before bed."
      ]
    },
    {
      id: "cina", block: "seara", off: 780, dur: 30, alarms: [0], days: ALL_DAYS,
      t: ["Cina · ușoară, caldă, devreme", "Dinner · light, warm, early"],
      d: [
        "Cu cel puțin 3 ore înainte de somn, pentru ca temperatura centrală a corpului să poată scădea natural la culcare.",
        "At least 3 hours before sleep so core body temperature can drop naturally at bedtime."
      ]
    },
    {
      id: "lumina-jos", block: "seara", off: 870, dur: 10, alarms: [0], days: ALL_DAYS,
      t: ["Coboară lumina · ecrane la minim", "Lower the light · dim screens"],
      d: [
        "Stinge plafoniera, trece pe lămpi joase calde și redu luminozitatea ecranelor pentru a nu întârzia melatonina.",
        "Turn off overhead lights, switch to low warm lamps, and dim screens so melatonin is not delayed."
      ]
    },
    {
      id: "bucle", block: "seara", off: 900, dur: 15, alarms: [0], days: ALL_DAYS,
      t: ["Închiderea buclelor · descărcare + revizuire", "Closing the loops · dump + review"],
      d: [
        "Notează tot ce a rămas neterminat cu primul pas concret lângă fiecare, apoi 3 lucruri care au mers bine și o singură lecție.",
        "Write down everything unfinished with its concrete first step, then 3 things that went well and one single lesson."
      ]
    },
    {
      id: "noapte", block: "noapte", off: 950, dur: 30, alarms: [15, 0], days: ALL_DAYS,
      t: ["Ritualul de noapte · relaxare + vizualizare", "Night ritual · relaxation + visualization"],
      d: [
        "Alarma cu 15 min înainte = oprește ecranele.\n\n5 min relaxare progresivă, 5 min aceeași scenă de vizualizare ca dimineața, o întrebare deschisă pentru noapte și recunoștință la timpul trecut. Cameră la 18–19 °C, întuneric complet.",
        "The 15-minute early alarm = screens off.\n\n5 min progressive relaxation, 5 min of the morning visualization scene, one open question for the night, and gratitude in the past tense. Room at 18–19 °C, complete darkness."
      ]
    }
  ];

  // Cele 10 repere (yama/niyama), bilingve, aliniate cu doy % 10 din pagina principală
  var REPERE = [
    ["Ahimsa", ["Non-vătămare", "Non-harming"], ["Prinde o propoziție pe care ți-o spui ție și pe care nu ai spune-o unui prieten. Reformuleaz-o cu voce tare.", "Catch one sentence you say to yourself that you would not say to a friend. Rephrase it out loud."]],
    ["Satya", ["Adevăr", "Truthfulness"], ["Notează în jurnal exact ce s-a întâmplat, inclusiv pașii pe care nu i-ai făcut. Fără nicio corecție.", "Write in the journal exactly what happened, including steps you skipped. No editing."]],
    ["Asteya", ["A nu lua ce nu ți se cuvine", "Non-stealing"], ["Măsoară o singură dată cât ai stat pe telefon. Nu schimba nimic — doar află cifra exactă.", "Measure once today how long you spent on your phone. Change nothing — just learn the exact number."]],
    ["Brahmacharya", ["Folosirea justă a energiei", "Right use of energy"], ["Prima oră fără niciun ecran. Fără excepții, fără „doar o dată, repede”.", "First hour with no screens at all. No exceptions, no 'just a quick check'."]],
    ["Aparigraha", ["A nu acumula", "Non-grasping"], ["Alege un singur obiectiv pe care îl duci mai departe și scrie ce amâni ca să-l poți duce.", "Pick one single goal to move forward and write down what you postpone so you can carry it."]],
    ["Shaucha", ["Curățenie", "Clarity"], ["Cinci minute de ordine într-un singur loc: biroul, un sertar sau inboxul. Dus până la capăt.", "Five minutes of order in one single place: your desk, a drawer, or your inbox. Finished completely."]],
    ["Santosha", ["Mulțumire", "Contentment"], ["Cele trei recunoștințe de azi să fie despre lucruri de sub o oră vechime.", "Make today's three gratitudes about things less than an hour old."]],
    ["Tapas", ["Ardere, disciplină", "Discipline"], ["Du blocul de 90 de minute până la capăt fără să verifici nimic.", "Carry the 90-minute focus block to the end without checking anything."]],
    ["Svadhyaya", ["Studiul de sine", "Self-study"], ["La revizuire scrie o singură lecție și oprește-te acolo. Fără explicații.", "During your review write one single lesson and stop there. No justifications."]],
    ["Ishvara pranidhana", ["Predarea rezultatului", "Surrender of outcome"], ["După vizualizare, nu verifica nimic legat de obiectivul tău. Nici statistici, nici semne.", "After visualization, check nothing related to your goal. No stats, no signs."]]
  ];

  var STR = {
    wakeLab: ["Ora de trezire", "Wake time"],
    shiftAll: ["Mută proporțional toată ziua", "Shift whole day proportionally"],
    editMode: ["Mod modificare", "Edit mode"],
    viewMode: ["Mod vizualizare", "View only"],
    addBtn: ["+ Adaugă activitate", "+ Add activity"],
    undoBtn: ["Anulează", "Undo"],
    resetBtn: ["Resetează implicit", "Reset default"],
    resetConfirm: ["Sigur? Apasă din nou", "Sure? Click again"],
    optWeekdays: ["Focalizare doar L–V", "Focus blocks Mon–Fri only"],
    optRepere: ["Include Reperul zilei (ciclu 10 zile)", "Include daily foundation (10-day cycle)"],
    tabList: ["Listă cu bife", "Checklist"],
    tabTimeline: ["Cronologie vizuală", "Visual timeline"],
    tlTitle: ["Cronologia zilei", "Day timeline"],
    tlHintDesktop: ["Trage blocul pentru a muta ora · mânerele sus/jos pentru durată · clic pe loc liber pentru activitate nouă", "Drag a block to move time · top/bottom handles to resize · click empty space to add"],
    tlHintTouch: ["Apasă pe un bloc ca să apară mânerele de redimensionare · bifează direct activitățile dorite", "Tap a block to reveal resize handles · check activities directly"],
    listTitle: ["Activitățile tale", "Your activities"],
    fAll: ["Toate", "All"],
    fOn: ["Active", "Active"],
    fOff: ["Debifate", "Unchecked"],
    countActive: ["{a} active din {t}", "{a} active of {t}"],
    formNew: ["Activitate nouă", "New activity"],
    formEdit: ["Modifică activitatea", "Edit activity"],
    fTitle: ["Numele activității", "Activity title"],
    fTitlePh: ["ex: Citit, Plimbare, Meditație...", "e.g. Reading, Walk, Meditation..."],
    fDesc: ["Notă / descriere (apare în Google Calendar)", "Note / description (shown in Google Calendar)"],
    fDescPh: ["Detalii opționale sau intenția activității...", "Optional details or intention..."],
    fStart: ["Început", "Start"],
    fEnd: ["Sfârșit", "End"],
    fDur: ["Durată: {m} min", "Duration: {m} min"],
    fDays: ["Zilele săptămânii", "Days of week"],
    pDaily: ["Zilnic", "Daily"],
    pWeek: ["Luni–Vineri", "Mon–Fri"],
    pWend: ["Weekend", "Weekend"],
    fAlarm: ["Notificare / alarmă", "Notification / reminder"],
    al0: ["La oră fixă (0 min)", "At exact start (0 min)"],
    al5: ["Cu 5 min înainte + la fix", "5 min before + at start"],
    al10: ["Cu 10 min înainte + la fix", "10 min before + at start"],
    al15: ["Cu 15 min înainte + la fix", "15 min before + at start"],
    alNone: ["Fără alarmă", "No reminder"],
    fBlock: ["Fereastră / culoare", "Window / color"],
    saveAct: ["Salvează activitatea", "Save activity"],
    addAct: ["Adaugă în program", "Add to schedule"],
    delAct: ["Elimină", "Remove"],
    close: ["Închide", "Close"],
    dailyTag: ["Zilnic", "Daily"],
    weekTag: ["L–V", "Mon–Fri"],
    wendTag: ["S–D", "Sat–Sun"],
    dayShort: [
      ["L", "M", "M", "J", "V", "S", "D"],
      ["M", "T", "W", "T", "F", "S", "S"]
    ],
    emptyMsg: ["Nu ai nicio activitate în această filtrare.", "No activities match this filter."],
    emptyAll: ["Nu ai nicio activitate în program. Adaugă una nouă sau restaurează programul implicit.", "Your schedule is empty. Add an activity or restore the default routine."],
    toastAdded: ["Activitate adăugată în program", "Activity added to schedule"],
    toastSaved: ["Activitate actualizată", "Activity updated"],
    toastDeleted: ["Activitate eliminată", "Activity removed"],
    toastUndone: ["Modificare anulată", "Change undone"],
    toastReset: ["Programul implicit a fost restaurat", "Default schedule restored"],
    toastShifted: ["Programul a fost mutat după ora de trezire {t}", "Schedule shifted to wake time {t}"],
    toastNeedTitle: ["Scrie un nume pentru activitate", "Enter a title for the activity"],
    editTip: ["Modifică", "Edit"],
    delTip: ["Elimină", "Remove"],
    nowLabel: ["acum", "now"],
    icsDl: ["Descarcă .ics", "Download .ics"],
    icsCopy: ["Copiază .ics", "Copy .ics"],
    icsDone: ["Fișierul .ics a fost descărcat", ".ics file downloaded"],
    icsCopied: ["Conținutul .ics a fost copiat", ".ics text copied"]
  };

  function pad(n) {
    return String(n).padStart(2, "0");
  }
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function hm(mins) {
    var m = clamp(Math.round(mins), 0, MAX_MIN);
    return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  }
  function toMin(str, fallback) {
    if (!str || typeof str !== "string") return fallback;
    var p = str.split(":");
    if (p.length < 2) return fallback;
    var h = parseInt(p[0], 10);
    var m = parseInt(p[1], 10);
    if (isNaN(h) || isNaN(m)) return fallback;
    return clamp(h * 60 + m, 0, MAX_MIN);
  }
  function deepClone(x) {
    return JSON.parse(JSON.stringify(x));
  }
  function tr(key, lang, vars) {
    var entry = STR[key];
    var s = Array.isArray(entry) ? entry[lang === "en" ? 1 : 0] : String(entry || key);
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          s = s.split("{" + k + "}").join(vars[k]);
        }
      }
    }
    return s;
  }

  function findTemplate(id) {
    for (var i = 0; i < DEFAULT_TEMPLATES.length; i++) {
      if (DEFAULT_TEMPLATES[i].id === id) return DEFAULT_TEMPLATES[i];
    }
    return null;
  }

  function itemTitle(item, lang) {
    if (item.customTitle && item.customTitle.trim()) return item.customTitle.trim();
    var tpl = findTemplate(item.id);
    if (tpl) return tpl.t[lang === "en" ? 1 : 0];
    return item.title || item.id || "";
  }

  function itemDesc(item, lang) {
    if (typeof item.customDesc === "string") return item.customDesc;
    var tpl = findTemplate(item.id);
    if (tpl) return tpl.d[lang === "en" ? 1 : 0];
    return item.desc || "";
  }

  function createDefaultSchedule(wakeMin) {
    var w = typeof wakeMin === "number" && !isNaN(wakeMin) ? clamp(Math.round(wakeMin), 0, 1200) : 330;
    var items = DEFAULT_TEMPLATES.map(function (tpl) {
      var rawStart = w + tpl.off;
      var s = ((rawStart % 1440) + 1440) % 1440;
      var e = clamp(s + tpl.dur, s + MIN_DUR, MAX_MIN);
      if (e - s < MIN_DUR) {
        s = Math.max(0, MAX_MIN - tpl.dur);
        e = MAX_MIN;
      }
      return {
        id: tpl.id,
        block: tpl.block,
        startMin: s,
        endMin: e,
        enabled: true,
        days: tpl.days.slice(),
        alarms: tpl.alarms.slice(),
        custom: false,
        customTitle: null,
        customDesc: null
      };
    });
    return {
      version: 2,
      wakeMin: w,
      weekdaysOnly: true,
      includeRepere: true,
      items: items
    };
  }

  function normalizeDays(days, fallback) {
    if (!Array.isArray(days) || !days.length) return (fallback || ALL_DAYS).slice();
    var out = [];
    for (var i = 0; i < ALL_DAYS.length; i++) {
      if (days.indexOf(ALL_DAYS[i]) >= 0) out.push(ALL_DAYS[i]);
    }
    return out.length ? out : (fallback || ALL_DAYS).slice();
  }

  function normalizeAlarms(alarms) {
    if (!Array.isArray(alarms)) return [0];
    var out = [];
    for (var i = 0; i < alarms.length; i++) {
      var v = parseInt(alarms[i], 10);
      if (!isNaN(v) && v >= 0 && v <= 120 && out.indexOf(v) < 0) out.push(v);
    }
    return out;
  }

  function normalizeSchedule(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.items)) {
      return createDefaultSchedule(330);
    }
    var wakeMin = typeof raw.wakeMin === "number" && !isNaN(raw.wakeMin) ? clamp(Math.round(raw.wakeMin), 0, 1380) : 330;
    var seen = {};
    var items = [];
    for (var i = 0; i < raw.items.length; i++) {
      var it = raw.items[i];
      if (!it || typeof it !== "object") continue;
      var id = typeof it.id === "string" && it.id.trim() ? it.id.trim().slice(0, 64) : ("cust-" + Date.now() + "-" + i);
      if (seen[id]) id = id + "-" + i;
      seen[id] = true;
      var s = clamp(Math.round(typeof it.startMin === "number" ? it.startMin : 480), 0, MAX_MIN - MIN_DUR);
      var e = clamp(Math.round(typeof it.endMin === "number" ? it.endMin : (s + 30)), s + MIN_DUR, MAX_MIN);
      var blk = VALID_BLOCKS.indexOf(it.block) >= 0 ? it.block : "personal";
      var tpl = findTemplate(id);
      items.push({
        id: id,
        block: blk,
        startMin: s,
        endMin: e,
        enabled: it.enabled !== false,
        days: normalizeDays(it.days, tpl ? tpl.days : ALL_DAYS),
        alarms: normalizeAlarms(it.alarms),
        custom: it.custom === true || !tpl,
        customTitle: typeof it.customTitle === "string" ? it.customTitle.slice(0, 140) : (typeof it.title === "string" && !tpl ? it.title.slice(0, 140) : null),
        customDesc: typeof it.customDesc === "string" ? it.customDesc.slice(0, 1500) : (typeof it.desc === "string" && !tpl ? it.desc.slice(0, 1500) : null)
      });
    }
    return {
      version: 2,
      wakeMin: wakeMin,
      weekdaysOnly: raw.weekdaysOnly !== false,
      includeRepere: raw.includeRepere !== false,
      items: items
    };
  }

  function shiftWake(schedule, newWakeMin) {
    var next = deepClone(schedule);
    var oldW = next.wakeMin;
    var w = clamp(Math.round(newWakeMin), 0, 1200);
    var delta = w - oldW;
    next.wakeMin = w;
    if (delta === 0) return next;
    next.items.forEach(function (it) {
      var dur = Math.max(MIN_DUR, it.endMin - it.startMin);
      var ns = it.startMin + delta;
      // Păstrăm în 00:00–23:54 fără să strivim durata
      if (ns < 0) ns = ((ns % 1440) + 1440) % 1440;
      if (ns > MAX_MIN - MIN_DUR) ns = ns % 1440;
      if (ns + dur > MAX_MIN) {
        // Dacă sare peste miezul nopții la trezire târzie, se așază la începutul zilei următoare (00:00+)
        if (ns >= 1320 && delta > 0) {
          ns = Math.max(0, (it.startMin + delta) - 1440);
        } else {
          ns = Math.max(0, MAX_MIN - dur);
        }
      }
      it.startMin = clamp(ns, 0, MAX_MIN - MIN_DUR);
      it.endMin = clamp(it.startMin + dur, it.startMin + MIN_DUR, MAX_MIN);
    });
    return next;
  }

  function formatDaysTag(days, lang) {
    var d = normalizeDays(days, ALL_DAYS);
    if (d.length === 7) return tr("dailyTag", lang);
    if (d.length === 5 && WEEKDAYS.every(function (x) { return d.indexOf(x) >= 0; })) return tr("weekTag", lang);
    if (d.length === 2 && d.indexOf("SA") >= 0 && d.indexOf("SU") >= 0) return tr("wendTag", lang);
    var shorts = STR.dayShort[lang === "en" ? 1 : 0];
    return d.map(function (code) { return shorts[ALL_DAYS.indexOf(code)]; }).join("·");
  }

  // Calculează ferestrele celor 5 blocuri circadiane pentru Arcul Zilei + Rutină (mereu contigue, sumă 24h)
  function computeBlockWindows(schedule) {
    var sc = normalizeSchedule(schedule);
    var baseStartH = Math.max(0, Math.min(12, Math.floor(sc.wakeMin / 60)));
    var order = ["trezire", "dimineata", "zi", "seara", "noapte"];
    var defaultOffsets = { trezire: [0, 2.5], dimineata: [1.5, 4], zi: [3.5, 12.5], seara: [12.5, 16], noapte: [16, 17.5] };
    var ranges = {};

    order.forEach(function (bid) {
      var list = sc.items.filter(function (it) { return it.enabled && it.block === bid; });
      if (list.length) {
        var minS = Math.min.apply(null, list.map(function (x) { return x.startMin; }));
        var maxE = Math.max.apply(null, list.map(function (x) { return x.endMin; }));
        ranges[bid] = {
          startMin: minS,
          endMin: maxE,
          time: hm(minS) + " – " + hm(maxE)
        };
      } else {
        var d0 = sc.wakeMin + Math.round(defaultOffsets[bid][0] * 60);
        var d1 = sc.wakeMin + Math.round(defaultOffsets[bid][1] * 60);
        var s = clamp(d0 % 1440, 0, MAX_MIN - MIN_DUR);
        var e = clamp(Math.max(s + 30, d1 % 1440), s + MIN_DUR, MAX_MIN);
        ranges[bid] = { startMin: s, endMin: e, time: hm(s) + " – " + hm(e) };
      }
    });

    // Construim partiția strict contiguă pe 24h pornind de la baseStartH (pentru bara .arc-track)
    var toAxis = function (minVal) {
      var h = minVal / 60;
      return h < baseStartH ? h + 24 : h;
    };
    var starts = [
      baseStartH,
      Math.max(baseStartH + 2.2, toAxis(ranges.dimineata.startMin)),
      Math.max(baseStartH + 4.2, toAxis(ranges.zi.startMin)),
      Math.max(baseStartH + 10, toAxis(ranges.seara.startMin)),
      Math.max(baseStartH + 13.5, toAxis(ranges.noapte.startMin))
    ];
    // Asigurăm monotonie strictă (Trezire >= 2.2h, restul >= 1.8h ca etichetele să fie mereu lizibile)
    var minGap = [0, 2.2, 2.0, 2.5, 2.2];
    for (var i = 1; i < starts.length; i++) {
      if (starts[i] < starts[i - 1] + minGap[i]) starts[i] = starts[i - 1] + minGap[i];
    }
    var endCap = baseStartH + 24;
    if (starts[4] > endCap - 2.2) starts[4] = endCap - 2.2;
    for (var j = 3; j >= 1; j--) {
      if (starts[j] > starts[j + 1] - minGap[j + 1]) starts[j] = starts[j + 1] - minGap[j + 1];
    }

    var arc = {};
    for (var k = 0; k < order.length; k++) {
      var a = starts[k];
      var b = k < 4 ? starts[k + 1] : endCap;
      arc[order[k]] = {
        h: [a, b],
        time: ranges[order[k]].time,
        startLabel: hm(ranges[order[k]].startMin)
      };
    }
    return { baseStartH: baseStartH, baseLabel: pad(baseStartH) + ":00", blocks: arc };
  }

  // Sweep-line pe intervalele VIZUALE (inclusiv MIN_VISUAL_MIN) -> zero coliziuni pe blocuri scurte
  function layoutColumns(items) {
    var sorted = items.slice().sort(function (a, b) {
      return (a.startMin - b.startMin) || ((b.endMin - b.startMin) - (a.endMin - a.startMin));
    });
    var placed = [];
    var clusters = [];
    var curCluster = [];
    var curMaxEnd = -1;

    sorted.forEach(function (it) {
      var visEnd = Math.max(it.endMin, it.startMin + MIN_VISUAL_MIN);
      if (curCluster.length && it.startMin >= curMaxEnd) {
        clusters.push(curCluster);
        curCluster = [];
        curMaxEnd = -1;
      }
      curCluster.push({ item: it, start: it.startMin, visEnd: visEnd });
      if (visEnd > curMaxEnd) curMaxEnd = visEnd;
    });
    if (curCluster.length) clusters.push(curCluster);

    clusters.forEach(function (cluster) {
      var colEnds = [];
      cluster.forEach(function (node) {
        var col = -1;
        for (var c = 0; c < colEnds.length; c++) {
          if (colEnds[c] <= node.start) {
            col = c;
            break;
          }
        }
        if (col < 0) {
          col = colEnds.length;
          colEnds.push(node.visEnd);
        } else {
          colEnds[col] = node.visEnd;
        }
        node.col = col;
      });
      var total = colEnds.length || 1;
      cluster.forEach(function (node) {
        placed.push({ item: node.item, col: node.col, total: total, visEnd: node.visEnd });
      });
    });
    return placed;
  }

  /* ---------- Utilitare Calendar (.ics + RFC 3339 pentru Google API) ---------- */
  var JS_DAY_TO_CODE = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

  function nextMatchingDate(baseDate, daysArr) {
    var d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 12, 0, 0);
    var days = normalizeDays(daysArr, ALL_DAYS);
    if (days.length === 7) return d;
    for (var i = 0; i < 7; i++) {
      if (days.indexOf(JS_DAY_TO_CODE[d.getDay()]) >= 0) return d;
      d.setDate(d.getDate() + 1);
    }
    return d;
  }

  function ymdCompact(d) {
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  }
  function ymdIso(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function doy(d) {
    return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);
  }
  function rfc3339Local(dateObj, mins) {
    var m = clamp(Math.round(mins), 0, MAX_MIN);
    var targetH = Math.floor(m / 60);
    var targetM = m % 60;
    var local = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), targetH, targetM, 0);
    // Protecție pentru ora inexistentă la trecerea la ora de vară (spring-forward DST)
    var offMin = -local.getTimezoneOffset();
    var sign = offMin >= 0 ? "+" : "-";
    var abs = Math.abs(offMin);
    return ymdIso(local) + "T" + pad(local.getHours()) + ":" + pad(local.getMinutes()) + ":00" + sign + pad(Math.floor(abs / 60)) + ":" + pad(abs % 60);
  }
  function userTimeZone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Bucharest";
    } catch (e) {
      return "Europe/Bucharest";
    }
  }

  function escICS(s) {
    return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }
  function foldICS(line) {
    if (typeof TextEncoder === "undefined") return line;
    var b = new TextEncoder().encode(line);
    if (b.length <= 73) return line;
    var out = [];
    var buf = b;
    while (buf.length > 73) {
      var cut = 73;
      while (cut > 0 && (buf[cut] & 0xC0) === 0x80) cut--;
      out.push(new TextDecoder().decode(buf.slice(0, cut)));
      buf = buf.slice(cut);
    }
    out.push(new TextDecoder().decode(buf));
    return out.join("\r\n ");
  }

  function buildICS(schedule, lang, startDateStr) {
    var sc = normalizeSchedule(schedule);
    var li = lang === "en" ? 1 : 0;
    var d0 = startDateStr ? new Date(startDateStr + "T12:00:00") : new Date();
    if (isNaN(d0.getTime())) d0 = new Date();
    var stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    var tz = userTimeZone();
    var lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Arhitectura Zilei//Rutina Personalizata//RO",
      "CALSCALE:GREGORIAN",
      "X-WR-CALNAME:Arhitectura Zilei",
      "X-WR-TIMEZONE:" + tz
    ];
    if (tz === "Europe/Bucharest") {
      lines.push(
        "BEGIN:VTIMEZONE", "TZID:Europe/Bucharest", "X-LIC-LOCATION:Europe/Bucharest",
        "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0300", "TZNAME:EEST",
        "DTSTART:19700329T030000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT",
        "BEGIN:STANDARD", "TZOFFSETFROM:+0300", "TZOFFSETTO:+0200", "TZNAME:EET",
        "DTSTART:19701025T040000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD",
        "END:VTIMEZONE"
      );
    }
    var tag = ymdCompact(d0);
    sc.items.forEach(function (it) {
      if (!it.enabled) return;
      var evDate = nextMatchingDate(d0, it.days);
      var rrule = it.days.length === 7 ? "RRULE:FREQ=DAILY" : ("RRULE:FREQ=WEEKLY;BYDAY=" + it.days.join(","));
      var title = itemTitle(it, lang);
      var desc = itemDesc(it, lang);
      lines.push(
        "BEGIN:VEVENT",
        "UID:" + it.id + "-" + tag + "@arhitecturazilei.ro",
        "DTSTAMP:" + stamp,
        "SEQUENCE:0",
        "STATUS:CONFIRMED",
        "DTSTART;TZID=" + tz + ":" + ymdCompact(evDate) + "T" + hm(it.startMin).replace(":", "") + "00",
        "DTEND;TZID=" + tz + ":" + ymdCompact(evDate) + "T" + hm(it.endMin).replace(":", "") + "00",
        rrule,
        foldICS("SUMMARY:" + escICS(title)),
        foldICS("DESCRIPTION:" + escICS(desc)),
        "TRANSP:TRANSPARENT"
      );
      it.alarms.forEach(function (a) {
        lines.push("BEGIN:VALARM", "ACTION:DISPLAY", foldICS("DESCRIPTION:" + escICS(title)), "TRIGGER:-PT" + a + "M", "END:VALARM");
      });
      lines.push("END:VEVENT");
    });

    if (sc.includeRepere) {
      var baseIdx = doy(d0) % REPERE.length;
      REPERE.forEach(function (r, idx) {
        var offset = (idx - baseIdx + REPERE.length) % REPERE.length;
        var d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + offset, 12, 0, 0);
        var n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12, 0, 0);
        var pref = li === 1 ? "Today's foundation · " : "Reperul zilei · ";
        var foot = li === 1 ? "\n\nFull foundation: arhitecturazilei.ro/en/" : "\n\nReperul întreg: arhitecturazilei.ro";
        lines.push(
          "BEGIN:VEVENT",
          "UID:reper-" + idx + "-" + tag + "@arhitecturazilei.ro",
          "DTSTAMP:" + stamp,
          "SEQUENCE:0",
          "STATUS:CONFIRMED",
          "DTSTART;VALUE=DATE:" + ymdCompact(d),
          "DTEND;VALUE=DATE:" + ymdCompact(n),
          "RRULE:FREQ=DAILY;INTERVAL=10",
          foldICS("SUMMARY:" + escICS(pref + r[0])),
          foldICS("DESCRIPTION:" + escICS(r[0] + " — " + r[1][li] + "\n\n" + r[2][li] + foot)),
          "TRANSP:TRANSPARENT",
          "END:VEVENT"
        );
      });
    }
    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
  }

  /* =========================================================
     EDITORUL VIZUAL INTERACTIV
     ========================================================= */
  function mountEditor(root, opts) {
    if (!root) return null;
    var state = {
      editMode: true,
      selectedId: null,
      formMode: null, // null | 'new' | 'edit'
      formDraft: null,
      filter: "all", // 'all' | 'on' | 'off'
      mobTab: (global.innerWidth < 960 || (global.matchMedia && global.matchMedia("(pointer: coarse)").matches)) ? "list" : "timeline",
      undoStack: [],
      resetArmed: false,
      resetTimer: null,
      shiftAllOnWake: true,
      scrolledOnce: false,
      drag: null
    };

    var hud = document.getElementById("az-drag-hud");
    if (!hud) {
      hud = document.createElement("div");
      hud.id = "az-drag-hud";
      hud.className = "az-drag-hud";
      hud.hidden = true;
      document.body.appendChild(hud);
    }

    function lang() {
      return opts.getLang ? opts.getLang() : "ro";
    }
    function getSched() {
      var s = opts.getSchedule();
      return normalizeSchedule(s);
    }
    function commitSched(next, pushUndo, reason) {
      if (pushUndo) {
        state.undoStack.push(deepClone(getSched()));
        if (state.undoStack.length > 30) state.undoStack.shift();
      }
      opts.setSchedule(normalizeSchedule(next), reason || "edit");
      render();
    }
    function undo() {
      if (!state.undoStack.length) return false;
      var prev = state.undoStack.pop();
      opts.setSchedule(normalizeSchedule(prev), "undo");
      render();
      if (opts.toast) opts.toast(tr("toastUndone", lang()));
      return true;
    }

    function alarmPresetKey(alarms) {
      if (!alarms || !alarms.length) return "none";
      if (alarms.indexOf(15) >= 0) return "15";
      if (alarms.indexOf(10) >= 0) return "10";
      if (alarms.indexOf(5) >= 0) return "5";
      return "0";
    }
    function presetToAlarms(key) {
      if (key === "none") return [];
      if (key === "5") return [5, 0];
      if (key === "10") return [10, 0];
      if (key === "15") return [15, 0];
      return [0];
    }

    function inferBlockForMin(m) {
      return m < 420 ? "trezire" : (m < 570 ? "dimineata" : (m < 1080 ? "zi" : (m < 1260 ? "seara" : "noapte")));
    }

    function openNewForm(startMin) {
      var s = typeof startMin === "number" ? clamp(Math.round(startMin / 5) * 5, 0, MAX_MIN - 30) : 480;
      var e = clamp(s + 30, s + MIN_DUR, MAX_MIN);
      state.formMode = "new";
      state.selectedId = null;
      state.formDraft = {
        id: "cust-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
        block: inferBlockForMin(s),
        _blockPinned: false,
        startMin: s,
        endMin: e,
        enabled: true,
        days: ALL_DAYS.slice(),
        alarms: [0],
        custom: true,
        customTitle: "",
        customDesc: ""
      };
      if (global.innerWidth < 960) state.mobTab = "list";
      render();
      setTimeout(function () {
        var inp = root.querySelector("#azFTitle");
        if (inp) inp.focus();
      }, 30);
    }

    function openEditForm(item) {
      var L = lang();
      state.formMode = "edit";
      state.selectedId = item.id;
      state.formDraft = deepClone(item);
      state.formDraft._displayTitle = itemTitle(item, L);
      state.formDraft._displayDesc = itemDesc(item, L);
      state.formDraft._origTitle = state.formDraft._displayTitle;
      state.formDraft._origDesc = state.formDraft._displayDesc;
      if (global.innerWidth < 960) state.mobTab = "list";
      render();
    }

    function deleteItem(id) {
      var sc = getSched();
      var idx = sc.items.findIndex(function (x) { return x.id === id; });
      if (idx < 0) return;
      sc.items.splice(idx, 1);
      if (state.selectedId === id) {
        state.selectedId = null;
        if (state.formMode === "edit") state.formMode = null;
      }
      commitSched(sc, true, "delete");
      if (opts.toastUndo) opts.toastUndo(tr("toastDeleted", lang()), undo);
      else if (opts.toast) opts.toast(tr("toastDeleted", lang()));
    }

    function toggleItem(id) {
      var sc = getSched();
      var it = sc.items.find(function (x) { return x.id === id; });
      if (!it) return;
      it.enabled = !it.enabled;
      commitSched(sc, true, "toggle");
    }

    function updateItemTime(id, startMin, endMin, pushUndo) {
      var sc = getSched();
      var it = sc.items.find(function (x) { return x.id === id; });
      if (!it) return;
      var s = clamp(Math.round(startMin), 0, MAX_MIN - MIN_DUR);
      var e = clamp(Math.round(endMin), s + MIN_DUR, MAX_MIN);
      if (it.startMin === s && it.endMin === e) return;
      it.startMin = s;
      it.endMin = e;
      commitSched(sc, !!pushUndo, "time");
    }

    function downloadICS() {
      var sc = getSched();
      var L = lang();
      var d = new Date();
      d.setDate(d.getDate() + 1);
      var content = buildICS(sc, L, ymdIso(d));
      var blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "arhitectura-zilei.ics";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      if (opts.toast) opts.toast(tr("icsDone", L));
    }

    function copyICS() {
      var sc = getSched();
      var L = lang();
      var d = new Date();
      d.setDate(d.getDate() + 1);
      var content = buildICS(sc, L, ymdIso(d));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(content).then(function () {
          if (opts.toast) opts.toast(tr("icsCopied", L));
        }).catch(function () {
          downloadICS();
        });
      } else {
        downloadICS();
      }
    }

    /* ---------- Pointer Drag & Resize Engine ---------- */
    function startDrag(e, item, kind, blockEl, scrollBox, minHour) {
      if (!state.editMode) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();
      e.stopPropagation();

      var origStart = item.startMin;
      var origEnd = item.endMin;
      var dur = origEnd - origStart;
      var startY = e.clientY;
      var startScroll = scrollBox ? scrollBox.scrollTop : 0;
      var curStart = origStart;
      var curEnd = origEnd;
      var moved = false;
      var pointerId = e.pointerId;
      var lastAutoScroll = 0;

      try { blockEl.setPointerCapture(pointerId); } catch (err) {}

      function applyPreview(clientX, clientY, shiftKey) {
        var curScroll = scrollBox ? scrollBox.scrollTop : 0;
        var dy = (clientY - startY) + (curScroll - startScroll);
        if (!moved && Math.abs(dy) < 4) return;
        moved = true;
        blockEl.classList.add("dragging");

        var step = shiftKey ? 1 : 5;
        var dMin = Math.round((dy / PX_PER_MIN) / step) * step;

        if (kind === "move") {
          var ns = clamp(origStart + dMin, minHour * 60, MAX_MIN - dur);
          curStart = ns;
          curEnd = ns + dur;
        } else if (kind === "top") {
          curStart = clamp(origStart + dMin, minHour * 60, origEnd - MIN_DUR);
          curEnd = origEnd;
        } else if (kind === "bot") {
          curStart = origStart;
          curEnd = clamp(origEnd + dMin, origStart + MIN_DUR, MAX_MIN);
        }

        var topPx = 12 + (curStart - minHour * 60) * PX_PER_MIN;
        var hPx = Math.max(MIN_VISUAL_MIN, curEnd - curStart) * PX_PER_MIN;
        blockEl.style.top = topPx + "px";
        blockEl.style.height = hPx + "px";
        var tm = blockEl.querySelector(".az-ev-time");
        if (tm) tm.textContent = hm(curStart) + "–" + hm(curEnd);

        hud.hidden = false;
        hud.textContent = hm(curStart) + " – " + hm(curEnd) + " · " + (curEnd - curStart) + " min";
        hud.style.left = Math.min(global.innerWidth - 180, Math.max(12, clientX + 14)) + "px";
        hud.style.top = Math.max(12, clientY - 34) + "px";

        // Auto-scroll blând doar foarte aproape de margine, limitat la 1 pas / 60 ms
        var nowTs = Date.now();
        if (scrollBox && scrollBox.scrollHeight > scrollBox.clientHeight && nowTs - lastAutoScroll >= 60) {
          var rect = scrollBox.getBoundingClientRect();
          if (clientY < rect.top + 22) {
            scrollBox.scrollTop = Math.max(0, scrollBox.scrollTop - 8);
            lastAutoScroll = nowTs;
          } else if (clientY > rect.bottom - 22) {
            scrollBox.scrollTop = Math.min(scrollBox.scrollHeight, scrollBox.scrollTop + 8);
            lastAutoScroll = nowTs;
          }
        }
      }

      function cleanup(commit) {
        global.removeEventListener("pointermove", onMove);
        global.removeEventListener("pointerup", onUp);
        global.removeEventListener("pointercancel", onCancel);
        global.removeEventListener("keydown", onEsc);
        try { blockEl.releasePointerCapture(pointerId); } catch (err) {}
        blockEl.classList.remove("dragging");
        hud.hidden = true;
        state.drag = null;

        if (!commit) {
          render();
          return;
        }
        if (!moved) {
          // Simplu clic: selectează blocul pentru inspectare / editare
          state.selectedId = item.id;
          if (state.formMode === "edit") openEditForm(item);
          else render();
          return;
        }
        if (curStart !== origStart || curEnd !== origEnd) {
          updateItemTime(item.id, curStart, curEnd, true);
        } else {
          render();
        }
      }

      function onMove(ev) {
        if (ev.pointerId !== pointerId) return;
        applyPreview(ev.clientX, ev.clientY, ev.shiftKey);
      }
      function onUp(ev) {
        if (ev.pointerId !== pointerId) return;
        cleanup(true);
      }
      function onCancel(ev) {
        if (ev.pointerId !== pointerId) return;
        cleanup(false);
      }
      function onEsc(ev) {
        if (ev.key === "Escape") {
          ev.preventDefault();
          cleanup(false);
        }
      }

      state.drag = { cancel: function () { cleanup(false); } };
      global.addEventListener("pointermove", onMove);
      global.addEventListener("pointerup", onUp);
      global.addEventListener("pointercancel", onCancel);
      global.addEventListener("keydown", onEsc);
    }

    function render() {
      var L = lang();
      var sc = getSched();
      var activeCount = sc.items.filter(function (x) { return x.enabled; }).length;
      var prevScroll = null;
      var oldScrollEl = root.querySelector(".az-tl-scroll");
      if (oldScrollEl) prevScroll = oldScrollEl.scrollTop;

      root.innerHTML = "";

      // 1. Slot pentru bara de sincronizare Google Calendar (în container extern lângă Hero dacă există, altfel sus)
      var extHost = opts.googleSlotHost ? (typeof opts.googleSlotHost === "string" ? document.getElementById(opts.googleSlotHost) : opts.googleSlotHost) : null;
      var gcalSlot = document.createElement("div");
      gcalSlot.className = "az-gcal-slot";
      gcalSlot.id = opts.googleSlotId || "az-gcal-slot-main";
      if (extHost) {
        extHost.innerHTML = "";
        extHost.appendChild(gcalSlot);
      } else {
        root.appendChild(gcalSlot);
      }

      // 2. Bara de control a editorului
      var bar = document.createElement("div");
      bar.className = "az-ed-bar";

      var gLeft = document.createElement("div");
      gLeft.className = "az-ed-group";

      // Wake time box + nudge
      var wbox = document.createElement("div");
      wbox.className = "az-wake-box";
      var wLab = document.createElement("label");
      wLab.setAttribute("for", "azWakeInput");
      wLab.textContent = tr("wakeLab", L);
      var wMinus = document.createElement("button");
      wMinus.type = "button";
      wMinus.className = "az-nudge";
      wMinus.textContent = "−";
      wMinus.title = "-15 min";
      wMinus.setAttribute("aria-label", "-15 min");
      var wInp = document.createElement("input");
      wInp.type = "time";
      wInp.id = "azWakeInput";
      wInp.value = hm(sc.wakeMin);
      var wPlus = document.createElement("button");
      wPlus.type = "button";
      wPlus.className = "az-nudge";
      wPlus.textContent = "+";
      wPlus.title = "+15 min";
      wPlus.setAttribute("aria-label", "+15 min");

      function applyWakeChange(newMin) {
        var clamped = clamp(newMin, 0, 1200);
        if (clamped === sc.wakeMin) return;
        var next = state.shiftAllOnWake ? shiftWake(sc, clamped) : Object.assign(deepClone(sc), { wakeMin: clamped });
        commitSched(next, true, "wake");
        if (opts.toast) opts.toast(tr("toastShifted", L, { t: hm(clamped) }));
      }
      wMinus.onclick = function () { applyWakeChange(sc.wakeMin - 15); };
      wPlus.onclick = function () { applyWakeChange(sc.wakeMin + 15); };
      wInp.onchange = function () { applyWakeChange(toMin(wInp.value, sc.wakeMin)); };

      wbox.appendChild(wLab);
      wbox.appendChild(wMinus);
      wbox.appendChild(wInp);
      wbox.appendChild(wPlus);
      gLeft.appendChild(wbox);

      // Mod modificare toggle
      var modeBtn = document.createElement("button");
      modeBtn.type = "button";
      modeBtn.className = "az-mode-pill";
      modeBtn.setAttribute("aria-pressed", state.editMode ? "true" : "false");
      modeBtn.innerHTML = '<span class="az-mode-dot"></span><span>' + tr(state.editMode ? "editMode" : "viewMode", L) + "</span>";
      modeBtn.onclick = function () {
        state.editMode = !state.editMode;
        if (!state.editMode) state.formMode = null;
        render();
      };
      gLeft.appendChild(modeBtn);

      // Opțiuni rapide (L-V & Repere)
      var optWd = document.createElement("label");
      optWd.className = "az-toggle-inline";
      var optWdInp = document.createElement("input");
      optWdInp.type = "checkbox";
      optWdInp.checked = sc.weekdaysOnly;
      optWdInp.onchange = function () {
        var next = deepClone(sc);
        next.weekdaysOnly = optWdInp.checked;
        next.items.forEach(function (it) {
          var tpl = findTemplate(it.id);
          if (tpl && tpl.focus) {
            it.days = next.weekdaysOnly ? WEEKDAYS.slice() : ALL_DAYS.slice();
          }
        });
        commitSched(next, true, "weekdays");
      };
      optWd.appendChild(optWdInp);
      optWd.appendChild(document.createTextNode(tr("optWeekdays", L)));
      gLeft.appendChild(optWd);

      var optRp = document.createElement("label");
      optRp.className = "az-toggle-inline";
      var optRpInp = document.createElement("input");
      optRpInp.type = "checkbox";
      optRpInp.checked = sc.includeRepere;
      optRpInp.onchange = function () {
        var next = deepClone(sc);
        next.includeRepere = optRpInp.checked;
        commitSched(next, true, "repere");
      };
      optRp.appendChild(optRpInp);
      optRp.appendChild(document.createTextNode(tr("optRepere", L)));
      gLeft.appendChild(optRp);

      var gRight = document.createElement("div");
      gRight.className = "az-ed-group";

      var addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn primary";
      addBtn.id = "azAddBtn";
      addBtn.textContent = tr("addBtn", L);
      addBtn.onclick = function () {
        state.editMode = true;
        openNewForm(Math.min(MAX_MIN - 45, sc.wakeMin + 60));
      };
      gRight.appendChild(addBtn);

      var undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "btn ghost";
      undoBtn.id = "azUndoBtn";
      undoBtn.disabled = !state.undoStack.length;
      undoBtn.textContent = tr("undoBtn", L) + (state.undoStack.length ? " (" + state.undoStack.length + ")" : "");
      undoBtn.onclick = undo;
      gRight.appendChild(undoBtn);

      var rstBtn = document.createElement("button");
      rstBtn.type = "button";
      rstBtn.className = "btn ghost";
      rstBtn.id = "azResetSchedBtn";
      rstBtn.textContent = tr(state.resetArmed ? "resetConfirm" : "resetBtn", L);
      rstBtn.onclick = function () {
        if (!state.resetArmed) {
          state.resetArmed = true;
          clearTimeout(state.resetTimer);
          state.resetTimer = setTimeout(function () { state.resetArmed = false; render(); }, 4500);
          render();
          return;
        }
        state.resetArmed = false;
        clearTimeout(state.resetTimer);
        state.formMode = null;
        state.selectedId = null;
        commitSched(createDefaultSchedule(sc.wakeMin), true, "reset");
        if (opts.toast) opts.toast(tr("toastReset", L));
      };
      gRight.appendChild(rstBtn);

      bar.appendChild(gLeft);
      bar.appendChild(gRight);
      root.appendChild(bar);

      // 3. Comutator mobil Listă / Cronologie
      var mobSw = document.createElement("div");
      mobSw.className = "az-mob-switch";
      [["list", "tabList"], ["timeline", "tabTimeline"]].forEach(function (pair) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-pressed", state.mobTab === pair[0] ? "true" : "false");
        b.textContent = tr(pair[1], L);
        b.onclick = function () { state.mobTab = pair[0]; render(); };
        mobSw.appendChild(b);
      });
      root.appendChild(mobSw);

      // 4. Grila 2 coloane: Cronologie + Panou listă/formular
      var grid = document.createElement("div");
      grid.className = "az-ed-grid";
      grid.setAttribute("data-mob", state.mobTab);

      // --- COLOANA STÂNGĂ: CRONOLOGIE VIZUALĂ ---
      var tlCard = document.createElement("div");
      tlCard.className = "az-tl-card";

      var tlHead = document.createElement("div");
      tlHead.className = "az-tl-head";
      var isCoarse = global.matchMedia && global.matchMedia("(pointer: coarse)").matches;
      var tlTopRow = document.createElement("div");
      tlTopRow.className = "az-tl-head-row";
      var tlTit = document.createElement("b");
      tlTit.textContent = tr("tlTitle", L);
      var expBtn = document.createElement("button");
      expBtn.type = "button";
      expBtn.className = "az-tl-exp-btn";
      expBtn.textContent = state.expandedDay
        ? (L === "en" ? "Compact view" : "Vedere compactă")
        : (L === "en" ? "Expand full day" : "Extinde toată ziua");
      expBtn.onclick = function () { state.expandedDay = !state.expandedDay; render(); };
      tlTopRow.appendChild(tlTit);
      tlTopRow.appendChild(expBtn);
      var tlHint = document.createElement("span");
      tlHint.textContent = tr(isCoarse ? "tlHintTouch" : "tlHintDesktop", L);
      tlHead.appendChild(tlTopRow);
      tlHead.appendChild(tlHint);
      tlCard.appendChild(tlHead);

      var tlScroll = document.createElement("div");
      tlScroll.className = "az-tl-scroll" + (state.expandedDay ? " az-tl-expanded" : "");

      var earliestMin = sc.items.length ? Math.min.apply(null, sc.items.map(function (x) { return x.startMin; })) : sc.wakeMin;
      var minHour = Math.max(0, Math.min(4, Math.floor(earliestMin / 60)));
      var maxHour = 24;
      var TOP_PAD = 12;
      var totalPx = TOP_PAD + (maxHour - minHour) * 60 * PX_PER_MIN + 16;

      var canvas = document.createElement("div");
      canvas.className = "az-tl-canvas";
      canvas.style.height = totalPx + "px";

      for (var hr = minHour; hr <= maxHour; hr++) {
        var y = TOP_PAD + (hr - minHour) * 60 * PX_PER_MIN;
        var hLine = document.createElement("div");
        hLine.className = "az-tl-hour";
        hLine.style.top = y + "px";
        var hSpan = document.createElement("span");
        hSpan.textContent = hr === 24 ? "24:00" : (pad(hr) + ":00");
        hLine.appendChild(hSpan);
        canvas.appendChild(hLine);

        if (hr < maxHour) {
          var half = document.createElement("div");
          half.className = "az-tl-half";
          half.style.top = (y + 30 * PX_PER_MIN) + "px";
          canvas.appendChild(half);
        }
      }

      // Linia „acum”
      var nowD = new Date();
      var nowM = nowD.getHours() * 60 + nowD.getMinutes();
      if (nowM >= minHour * 60 && nowM <= maxHour * 60) {
        var nowLine = document.createElement("div");
        nowLine.className = "az-tl-now";
        nowLine.style.top = (TOP_PAD + (nowM - minHour * 60) * PX_PER_MIN) + "px";
        nowLine.title = tr("nowLabel", L) + " · " + hm(nowM);
        canvas.appendChild(nowLine);
      }

      var slots = document.createElement("div");
      slots.className = "az-tl-slots";
      // Clic pe loc liber adaugă activitate nouă la ora exactă
      slots.addEventListener("click", function (ev) {
        if (!state.editMode) return;
        if (ev.target !== slots) return;
        var rect = slots.getBoundingClientRect();
        var relY = Math.max(0, ev.clientY - rect.top - TOP_PAD);
        var clickedMin = minHour * 60 + Math.floor((relY / PX_PER_MIN) / 15) * 15;
        openNewForm(clickedMin);
      });

      var placed = layoutColumns(sc.items);
      placed.forEach(function (p) {
        var it = p.item;
        var dur = it.endMin - it.startMin;
        var topPx = TOP_PAD + (it.startMin - minHour * 60) * PX_PER_MIN;
        var hPx = Math.max(MIN_VISUAL_MIN, dur) * PX_PER_MIN;
        var colW = 100 / p.total;
        var leftPct = p.col * colW;
        var bMeta = BLOCK_META[it.block] || BLOCK_META.personal;
        var titleTxt = itemTitle(it, L);

        var evEl = document.createElement("div");
        evEl.className = "az-ev" +
          (state.editMode ? " editable" : "") +
          (!it.enabled ? " disabled" : "") +
          (state.selectedId === it.id ? " selected" : "") +
          (hPx <= 34 ? " compact-chip" : "") +
          (hPx >= 54 ? " tall" : "");
        evEl.dataset.id = it.id;
        evEl.tabIndex = 0;
        evEl.setAttribute("role", "group");
        evEl.setAttribute("aria-label", titleTxt + ", " + hm(it.startMin) + " – " + hm(it.endMin));
        evEl.style.setProperty("--ev-c", bMeta.c);
        evEl.style.top = topPx + "px";
        evEl.style.height = hPx + "px";
        evEl.style.left = "calc(" + leftPct + "% + 2px)";
        evEl.style.width = "calc(" + colW + "% - 4px)";

        // Mânere sus / jos
        if (state.editMode) {
          var hTop = document.createElement("div");
          hTop.className = "az-h az-h-top";
          hTop.title = tr("fStart", L);
          hTop.addEventListener("pointerdown", function (e) { startDrag(e, it, "top", evEl, tlScroll, minHour); });
          evEl.appendChild(hTop);

          var hBot = document.createElement("div");
          hBot.className = "az-h az-h-bot";
          hBot.title = tr("fEnd", L);
          hBot.addEventListener("pointerdown", function (e) { startDrag(e, it, "bot", evEl, tlScroll, minHour); });
          evEl.appendChild(hBot);
        }

        var row = document.createElement("div");
        row.className = "az-ev-row";

        var chk = document.createElement("input");
        chk.type = "checkbox";
        chk.className = "az-ev-chk";
        chk.checked = it.enabled;
        chk.setAttribute("aria-label", titleTxt);
        chk.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
        chk.addEventListener("click", function (e) { e.stopPropagation(); });
        chk.addEventListener("change", function () { toggleItem(it.id); });
        row.appendChild(chk);

        var txt = document.createElement("div");
        txt.className = "az-ev-txt";
        var spT = document.createElement("span");
        spT.className = "az-ev-title";
        spT.textContent = titleTxt;
        var spH = document.createElement("span");
        spH.className = "az-ev-time";
        spH.textContent = hm(it.startMin) + "–" + hm(it.endMin);
        txt.appendChild(spT);
        txt.appendChild(spH);
        row.appendChild(txt);

        if (state.editMode) {
          var acts = document.createElement("div");
          acts.className = "az-ev-acts";
          var bEd = document.createElement("button");
          bEd.type = "button";
          bEd.className = "az-ev-mini";
          bEd.title = tr("editTip", L);
          bEd.setAttribute("aria-label", tr("editTip", L));
          bEd.textContent = "✎";
          bEd.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
          bEd.onclick = function (e) { e.stopPropagation(); openEditForm(it); };

          var bDel = document.createElement("button");
          bDel.type = "button";
          bDel.className = "az-ev-mini del";
          bDel.title = tr("delTip", L);
          bDel.setAttribute("aria-label", tr("delTip", L));
          bDel.textContent = "×";
          bDel.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
          bDel.onclick = function (e) { e.stopPropagation(); deleteItem(it.id); };

          acts.appendChild(bEd);
          acts.appendChild(bDel);
          row.appendChild(acts);
        }

        evEl.appendChild(row);

        // Drag pe corp (desktop direct; touch doar dacă e selectat ca să nu blocheze scroll-ul!)
        evEl.addEventListener("pointerdown", function (e) {
          if (e.target.closest("input,button,.az-h")) return;
          if (!state.editMode) {
            state.selectedId = it.id;
            render();
            return;
          }
          if (e.pointerType === "touch" && state.selectedId !== it.id) {
            state.selectedId = it.id;
            render();
            return;
          }
          startDrag(e, it, "move", evEl, tlScroll, minHour);
        });

        // Suport complet din tastatură pe blocul focalizat (fără bubbling de pe butoanele interne!)
        evEl.addEventListener("keydown", function (e) {
          if (e.target !== evEl) return;
          if (!state.editMode) return;
          var step = e.shiftKey ? 15 : 5;
          var d = Math.max(MIN_DUR, it.endMin - it.startMin);
          if (e.key === "ArrowUp") {
            e.preventDefault();
            state.refocusId = it.id;
            if (e.altKey) updateItemTime(it.id, it.startMin, it.endMin - step, true);
            else {
              var nsU = clamp(it.startMin - step, minHour * 60, MAX_MIN - d);
              updateItemTime(it.id, nsU, nsU + d, true);
            }
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            state.refocusId = it.id;
            if (e.altKey) updateItemTime(it.id, it.startMin, it.endMin + step, true);
            else {
              var nsD = clamp(it.startMin + step, minHour * 60, MAX_MIN - d);
              updateItemTime(it.id, nsD, nsD + d, true);
            }
          } else if (e.key === " ") {
            e.preventDefault();
            state.refocusId = it.id;
            toggleItem(it.id);
          } else if (e.key === "Enter") {
            e.preventDefault();
            openEditForm(it);
          } else if (e.key === "Delete" || e.key === "Backspace") {
            e.preventDefault();
            deleteItem(it.id);
          }
        });

        slots.appendChild(evEl);
      });

      canvas.appendChild(slots);
      tlScroll.appendChild(canvas);
      tlCard.appendChild(tlScroll);
      grid.appendChild(tlCard);

      // --- COLOANA DREAPTĂ: FORMULAR + LISTĂ CU BIFE ---
      var side = document.createElement("div");
      side.className = "az-side-card";

      var sHead = document.createElement("div");
      sHead.className = "az-side-head";
      var h3 = document.createElement("h3");
      h3.textContent = tr("listTitle", L) + " · " + tr("countActive", L, { a: activeCount, t: sc.items.length });
      sHead.appendChild(h3);

      var fp = document.createElement("div");
      fp.className = "az-filter-pills";
      [["all", "fAll"], ["on", "fOn"], ["off", "fOff"]].forEach(function (pair) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-pressed", state.filter === pair[0] ? "true" : "false");
        b.textContent = tr(pair[1], L);
        b.onclick = function () { state.filter = pair[0]; render(); };
        fp.appendChild(b);
      });
      sHead.appendChild(fp);
      side.appendChild(sHead);

      // Formular inline Adaugă / Editează
      if (state.formMode && state.formDraft) {
        side.appendChild(buildFormEl(L, sc));
      }

      // Lista cronologică
      var listEl = document.createElement("div");
      listEl.className = "az-list";
      var filtered = sc.items
        .slice()
        .sort(function (a, b) { return a.startMin - b.startMin; })
        .filter(function (it) {
          if (state.filter === "on") return it.enabled;
          if (state.filter === "off") return !it.enabled;
          return true;
        });

      if (!filtered.length) {
        var emp = document.createElement("div");
        emp.className = "az-empty";
        emp.innerHTML = "<p>" + tr(sc.items.length ? "emptyMsg" : "emptyAll", L) + "</p>";
        var eActs = document.createElement("div");
        eActs.className = "az-empty-acts";
        var bNew = document.createElement("button");
        bNew.type = "button";
        bNew.className = "btn primary";
        bNew.textContent = tr("addBtn", L);
        bNew.onclick = function () { openNewForm(sc.wakeMin + 60); };
        eActs.appendChild(bNew);
        if (!sc.items.length) {
          var bRes = document.createElement("button");
          bRes.type = "button";
          bRes.className = "btn ghost";
          bRes.textContent = tr("resetBtn", L);
          bRes.onclick = function () { commitSched(createDefaultSchedule(sc.wakeMin), true, "reset"); };
          eActs.appendChild(bRes);
        }
        emp.appendChild(eActs);
        listEl.appendChild(emp);
      } else {
        filtered.forEach(function (it) {
          var bMeta = BLOCK_META[it.block] || BLOCK_META.personal;
          var titleTxt = itemTitle(it, L);
          var row = document.createElement("div");
          row.className = "az-litem" + (!it.enabled ? " disabled" : "") + (state.selectedId === it.id ? " selected" : "");
          row.style.setProperty("--ev-c", bMeta.c);

          var chkWrap = document.createElement("label");
          chkWrap.className = "az-lchk-wrap";
          var cInp = document.createElement("input");
          cInp.type = "checkbox";
          cInp.checked = it.enabled;
          cInp.setAttribute("aria-label", titleTxt);
          cInp.onchange = function () { toggleItem(it.id); };
          chkWrap.appendChild(cInp);
          row.appendChild(chkWrap);

          var body = document.createElement("div");
          body.className = "az-lbody";
          var tit = document.createElement("div");
          tit.className = "az-ltit";
          tit.textContent = titleTxt;
          tit.onclick = function () { if (!state.editMode) return; openEditForm(it); };
          body.appendChild(tit);

          var times = document.createElement("div");
          times.className = "az-ltimes";
          var tS = document.createElement("input");
          tS.type = "time";
          tS.value = hm(it.startMin);
          tS.setAttribute("aria-label", titleTxt + " " + tr("fStart", L));
          tS.disabled = !state.editMode;
          tS.onchange = function () {
            var ns = toMin(tS.value, it.startMin);
            var dur = Math.max(MIN_DUR, it.endMin - it.startMin);
            updateItemTime(it.id, ns, Math.min(MAX_MIN, ns + dur), true);
          };

          var sep = document.createElement("span");
          sep.textContent = "–";
          sep.style.color = "var(--ink-3)";

          var tE = document.createElement("input");
          tE.type = "time";
          tE.value = hm(it.endMin);
          tE.setAttribute("aria-label", titleTxt + " " + tr("fEnd", L));
          tE.disabled = !state.editMode;
          tE.onchange = function () {
            var ne = toMin(tE.value, it.endMin);
            updateItemTime(it.id, it.startMin, Math.max(it.startMin + MIN_DUR, ne), true);
          };

          var tag = document.createElement("span");
          tag.className = "az-ltag";
          tag.textContent = formatDaysTag(it.days, L) + " · " + (it.endMin - it.startMin) + "m";

          times.appendChild(tS);
          times.appendChild(sep);
          times.appendChild(tE);
          times.appendChild(tag);
          body.appendChild(times);
          row.appendChild(body);

          var acts = document.createElement("div");
          acts.className = "az-lacts";
          if (state.editMode) {
            var bEd = document.createElement("button");
            bEd.type = "button";
            bEd.className = "az-lbtn";
            bEd.title = tr("editTip", L);
            bEd.setAttribute("aria-label", tr("editTip", L) + " " + titleTxt);
            bEd.textContent = "✎";
            bEd.onclick = function () { openEditForm(it); };

            var bDel = document.createElement("button");
            bDel.type = "button";
            bDel.className = "az-lbtn del";
            bDel.title = tr("delTip", L);
            bDel.setAttribute("aria-label", tr("delTip", L) + " " + titleTxt);
            bDel.textContent = "×";
            bDel.onclick = function () { deleteItem(it.id); };

            acts.appendChild(bEd);
            acts.appendChild(bDel);
          }
          row.appendChild(acts);
          listEl.appendChild(row);
        });
      }

      side.appendChild(listEl);
      grid.appendChild(side);
      root.appendChild(grid);

      // Restaurăm sau inițializăm scroll-ul cronologiei la wakeMin - 20 min abia când cronologia e vizibilă
      if (prevScroll !== null && prevScroll > 0) {
        tlScroll.scrollTop = prevScroll;
      } else if (!state.scrolledOnce && tlScroll.clientHeight > 0) {
        state.scrolledOnce = true;
        var initY = Math.max(0, TOP_PAD + (sc.wakeMin - 20 - minHour * 60) * PX_PER_MIN);
        tlScroll.scrollTop = initY;
      }

      // Refocalizăm blocul după editarea din tastatură
      if (state.refocusId) {
        var rfId = state.refocusId;
        state.refocusId = null;
        var rfEl = slots.querySelector('.az-ev[data-id="' + rfId.replace(/"/g, '\\"') + '"]');
        if (rfEl) rfEl.focus();
      }

      // Notifică modulul Google să randeze bara de sincronizare în slot
      if (global.AZGoogle && global.AZGoogle.renderSyncBar) {
        global.AZGoogle.renderSyncBar(gcalSlot, {
          lang: L,
          activeCount: activeCount,
          downloadICS: downloadICS,
          copyICS: copyICS
        });
      }
    }

    function buildFormEl(L, sc) {
      var d = state.formDraft;
      var form = document.createElement("form");
      form.className = "az-form";
      form.onsubmit = function (ev) {
        ev.preventDefault();
        var titleVal = (form.querySelector("#azFTitle").value || "").trim();
        if (!titleVal) {
          if (opts.toast) opts.toast(tr("toastNeedTitle", L));
          form.querySelector("#azFTitle").focus();
          return;
        }
        var descVal = form.querySelector("#azFDesc").value || "";
        var sVal = toMin(form.querySelector("#azFStart").value, d.startMin);
        var eVal = toMin(form.querySelector("#azFEnd").value, d.endMin);
        if (eVal < sVal + MIN_DUR) eVal = Math.min(MAX_MIN, sVal + MIN_DUR);
        var alVal = presetToAlarms(form.querySelector("#azFAlarm").value);

        var next = deepClone(sc);
        if (state.formMode === "new") {
          next.items.push({
            id: d.id,
            block: d.block,
            startMin: sVal,
            endMin: eVal,
            enabled: true,
            days: d.days.slice(),
            alarms: alVal,
            custom: true,
            customTitle: titleVal,
            customDesc: descVal
          });
          state.selectedId = d.id;
          state.formMode = null;
          state.formDraft = null;
          commitSched(next, true, "add");
          if (opts.toast) opts.toast(tr("toastAdded", L));
        } else {
          var target = next.items.find(function (x) { return x.id === d.id; });
          if (target) {
            target.block = d.block;
            target.startMin = sVal;
            target.endMin = eVal;
            target.days = d.days.slice();
            target.alarms = alVal;
            if (target.custom || titleVal !== d._origTitle) target.customTitle = titleVal;
            if (target.custom || descVal !== d._origDesc) target.customDesc = descVal;
          }
          state.formMode = null;
          state.formDraft = null;
          commitSched(next, true, "edit");
          if (opts.toast) opts.toast(tr("toastSaved", L));
        }
      };

      var fh = document.createElement("div");
      fh.className = "az-form-head";
      var fb = document.createElement("b");
      fb.textContent = tr(state.formMode === "new" ? "formNew" : "formEdit", L);
      var fx = document.createElement("button");
      fx.type = "button";
      fx.className = "az-lbtn";
      fx.textContent = "×";
      fx.setAttribute("aria-label", tr("close", L));
      fx.onclick = function () { state.formMode = null; state.formDraft = null; render(); };
      fh.appendChild(fb);
      fh.appendChild(fx);
      form.appendChild(fh);

      // Titlu
      var fgT = document.createElement("div");
      fgT.className = "az-fg";
      fgT.innerHTML = '<label for="azFTitle">' + tr("fTitle", L) + '</label><input type="text" id="azFTitle" maxlength="140" required>';
      var inpT = fgT.querySelector("#azFTitle");
      inpT.placeholder = tr("fTitlePh", L);
      inpT.value = state.formMode === "new" ? (d.customTitle || "") : (d._displayTitle || "");
      form.appendChild(fgT);

      // Ore cu nudge ±5 min
      var pair = document.createElement("div");
      pair.className = "az-time-pair";

      function mkTimeField(id, labKey, val, isEnd) {
        var fg = document.createElement("div");
        fg.className = "az-fg";
        var lb = document.createElement("label");
        lb.setAttribute("for", id);
        lb.textContent = tr(labKey, L);
        var ctl = document.createElement("div");
        ctl.className = "az-time-ctl";
        var bm = document.createElement("button");
        bm.type = "button";
        bm.className = "az-nudge";
        bm.textContent = "−";
        bm.title = "-5 min";
        var inp = document.createElement("input");
        inp.type = "time";
        inp.id = id;
        inp.value = hm(val);
        var bp = document.createElement("button");
        bp.type = "button";
        bp.className = "az-nudge";
        bp.textContent = "+";
        bp.title = "+5 min";

        function syncTimes(delta) {
          var sEl = form.querySelector("#azFStart");
          var eEl = form.querySelector("#azFEnd");
          var sv = toMin(sEl.value, d.startMin);
          var ev = toMin(eEl.value, d.endMin);
          if (!isEnd) {
            var curDur = Math.max(MIN_DUR, ev - sv);
            sv = clamp(sv + delta, 0, MAX_MIN - MIN_DUR);
            if (sv >= ev - MIN_DUR) ev = clamp(sv + curDur, sv + MIN_DUR, MAX_MIN);
          } else {
            ev = clamp(ev + delta, sv + MIN_DUR, MAX_MIN);
          }
          d.startMin = sv;
          d.endMin = ev;
          if (state.formMode === "new" && !d._blockPinned) {
            d.block = inferBlockForMin(sv);
            form.querySelectorAll(".az-col-btn").forEach(function (x, i) {
              x.setAttribute("aria-pressed", VALID_BLOCKS[i] === d.block ? "true" : "false");
            });
          }
          sEl.value = hm(sv);
          eEl.value = hm(ev);
          var dl = form.querySelector("#azFDur");
          if (dl) dl.textContent = tr("fDur", L, { m: ev - sv });
        }
        bm.onclick = function () { syncTimes(-5); };
        bp.onclick = function () { syncTimes(5); };
        inp.onchange = function () { syncTimes(0); };

        ctl.appendChild(bm);
        ctl.appendChild(inp);
        ctl.appendChild(bp);
        fg.appendChild(lb);
        fg.appendChild(ctl);
        return fg;
      }

      pair.appendChild(mkTimeField("azFStart", "fStart", d.startMin, false));
      pair.appendChild(mkTimeField("azFEnd", "fEnd", d.endMin, true));
      form.appendChild(pair);

      var durLine = document.createElement("div");
      durLine.id = "azFDur";
      durLine.className = "mono";
      durLine.style.cssText = "font-size:11.5px;color:var(--ink-3);margin:-4px 0 10px";
      durLine.textContent = tr("fDur", L, { m: d.endMin - d.startMin });
      form.appendChild(durLine);

      // Zilele săptămânii
      var fgD = document.createElement("div");
      fgD.className = "az-fg";
      var lbD = document.createElement("label");
      lbD.textContent = tr("fDays", L);
      fgD.appendChild(lbD);
      var dRow = document.createElement("div");
      dRow.className = "az-days-row";
      var shorts = STR.dayShort[L === "en" ? 1 : 0];
      ALL_DAYS.forEach(function (code, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "az-day-btn";
        b.textContent = shorts[idx];
        b.setAttribute("aria-pressed", d.days.indexOf(code) >= 0 ? "true" : "false");
        b.onclick = function () {
          var i = d.days.indexOf(code);
          if (i >= 0 && d.days.length > 1) d.days.splice(i, 1);
          else if (i < 0) d.days.push(code);
          d.days = normalizeDays(d.days, ALL_DAYS);
          b.setAttribute("aria-pressed", d.days.indexOf(code) >= 0 ? "true" : "false");
        };
        dRow.appendChild(b);
      });
      fgD.appendChild(dRow);

      var pre = document.createElement("div");
      pre.className = "az-presets";
      [["pDaily", ALL_DAYS], ["pWeek", WEEKDAYS], ["pWend", WEEKEND]].forEach(function (pr) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = tr(pr[0], L);
        b.onclick = function () {
          d.days = pr[1].slice();
          dRow.querySelectorAll(".az-day-btn").forEach(function (btn, i) {
            btn.setAttribute("aria-pressed", d.days.indexOf(ALL_DAYS[i]) >= 0 ? "true" : "false");
          });
        };
        pre.appendChild(b);
      });
      fgD.appendChild(pre);
      form.appendChild(fgD);

      // Alarmă
      var fgA = document.createElement("div");
      fgA.className = "az-fg";
      fgA.innerHTML = '<label for="azFAlarm">' + tr("fAlarm", L) + '</label><select id="azFAlarm">' +
        '<option value="0">' + tr("al0", L) + "</option>" +
        '<option value="5">' + tr("al5", L) + "</option>" +
        '<option value="10">' + tr("al10", L) + "</option>" +
        '<option value="15">' + tr("al15", L) + "</option>" +
        '<option value="none">' + tr("alNone", L) + "</option></select>";
      fgA.querySelector("#azFAlarm").value = alarmPresetKey(d.alarms);
      form.appendChild(fgA);

      // Bloc / culoare
      var fgB = document.createElement("div");
      fgB.className = "az-fg";
      var lbB = document.createElement("label");
      lbB.textContent = tr("fBlock", L);
      fgB.appendChild(lbB);
      var cRow = document.createElement("div");
      cRow.className = "az-colors-row";
      VALID_BLOCKS.forEach(function (bid) {
        var bm = BLOCK_META[bid];
        var cb = document.createElement("button");
        cb.type = "button";
        cb.className = "az-col-btn";
        cb.style.setProperty("--cc", bm.c);
        cb.setAttribute("aria-pressed", d.block === bid ? "true" : "false");
        cb.innerHTML = "<i></i><span>" + bm.n[L === "en" ? 1 : 0] + "</span>";
        cb.onclick = function () {
          d.block = bid;
          d._blockPinned = true;
          cRow.querySelectorAll(".az-col-btn").forEach(function (x, i) {
            x.setAttribute("aria-pressed", VALID_BLOCKS[i] === bid ? "true" : "false");
          });
        };
        cRow.appendChild(cb);
      });
      fgB.appendChild(cRow);
      form.appendChild(fgB);

      // Descriere
      var fgN = document.createElement("div");
      fgN.className = "az-fg";
      fgN.innerHTML = '<label for="azFDesc">' + tr("fDesc", L) + '</label><textarea id="azFDesc"></textarea>';
      var ta = fgN.querySelector("#azFDesc");
      ta.placeholder = tr("fDescPh", L);
      ta.value = state.formMode === "new" ? (d.customDesc || "") : (d._displayDesc || "");
      form.appendChild(fgN);

      // Butoane
      var fActs = document.createElement("div");
      fActs.className = "az-form-acts";
      var bSave = document.createElement("button");
      bSave.type = "submit";
      bSave.className = "btn primary";
      bSave.textContent = tr(state.formMode === "new" ? "addAct" : "saveAct", L);
      fActs.appendChild(bSave);

      if (state.formMode === "edit") {
        var bDel = document.createElement("button");
        bDel.type = "button";
        bDel.className = "btn ghost";
        bDel.textContent = tr("delAct", L);
        bDel.onclick = function () { deleteItem(d.id); };
        fActs.appendChild(bDel);
      }

      var bClose = document.createElement("button");
      bClose.type = "button";
      bClose.className = "btn ghost";
      bClose.textContent = tr("close", L);
      bClose.onclick = function () { state.formMode = null; state.formDraft = null; render(); };
      fActs.appendChild(bClose);
      form.appendChild(fActs);

      return form;
    }

    render();
    return {
      render: render,
      undo: undo,
      openNew: openNewForm,
      downloadICS: downloadICS,
      copyICS: copyICS,
      canUndo: function () { return state.undoStack.length > 0; }
    };
  }

  global.AZSchedule = {
    ALL_DAYS: ALL_DAYS,
    WEEKDAYS: WEEKDAYS,
    WEEKEND: WEEKEND,
    BLOCK_META: BLOCK_META,
    DEFAULT_TEMPLATES: DEFAULT_TEMPLATES,
    REPERE: REPERE,
    pad: pad,
    hm: hm,
    toMin: toMin,
    doy: doy,
    ymdIso: ymdIso,
    nextMatchingDate: nextMatchingDate,
    rfc3339Local: rfc3339Local,
    userTimeZone: userTimeZone,
    itemTitle: itemTitle,
    itemDesc: itemDesc,
    createDefaultSchedule: createDefaultSchedule,
    normalizeSchedule: normalizeSchedule,
    shiftWake: shiftWake,
    computeBlockWindows: computeBlockWindows,
    layoutColumns: layoutColumns,
    buildICS: buildICS,
    mountEditor: mountEditor
  };
})(window);
