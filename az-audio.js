/* =========================================================
   Arhitectura Zilei — Frecvențe Melodioase Theta (6 Hz) & Alpha (10 Hz)
   Sintetizator Web Audio API 100% offline:
   - Pad armonic cald filtrat low-pass cu respirație organică lentă
   - Motive melodice pentatonice blânde (timbru harpă/bol cald) cu ecou stereo discret
   - Strat binaural stereo pur (6 Hz Theta / 10 Hz Alpha) + puls blând pe difuzor
   - Pornire / oprire dintr-un clic, fade-in/out și crossfade lin, 0 auto-play
   ========================================================= */
(function (global) {
  "use strict";

  var STORAGE_KEY = "az-audio-prefs.v1";

  var MODES = {
    theta: {
      id: "theta",
      hz: 6,
      carrierL: 192,      // Centrat pe G3 (196 Hz) — audibil și pe laptop, consonant cu Cmaj9
      carrierR: 198,      // Diferență exactă 6.0 Hz -> Theta
      padFreqs: [196.0, 261.63, 329.63, 392.0, 493.88], // Cmaj9/G cald, bogat în medii (audibil pe orice difuzor)
      melodyPool: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25], // Pentatonic C major cald (C4–E5)
      phrases: [[0, 2, 3, 5], [5, 3, 2, 0], [1, 3, 4, 6], [4, 3, 2, 1], [2, 3, 5, 7]],
      filterCutoff: 1450,
      filterSweep: 320,
      chimeMs: [1800, 3100],
      name: ["Theta", "Theta"],
      label: ["Theta · 6 Hz", "Theta · 6 Hz"],
      shortLabel: ["Theta 6Hz", "Theta 6Hz"],
      badge: ["6 Hz", "6 Hz"],
      desc: [
        "Relaxare profundă, vizualizare, trezire și pregătire de somn · acord cald Cmaj9 + 192/198 Hz",
        "Deep relaxation, visualization, waking & sleep prep · warm Cmaj9 pad + 192/198 Hz"
      ],
      when: [
        "Ideal la trezire, vizualizare și seara înainte de culcare",
        "Best on waking, during visualization, and before sleep"
      ]
    },
    alpha: {
      id: "alpha",
      hz: 10,
      carrierL: 256,      // Centrat pe C4 (261.6 Hz) — curat și audibil pe orice difuzor
      carrierR: 266,      // Diferență exactă 10.0 Hz -> Alpha
      padFreqs: [261.63, 329.63, 392.0, 440.0, 523.25], // C6/Am7 luminos și limpede
      melodyPool: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99], // Pentatonic luminos (D4–G5)
      phrases: [[1, 2, 4, 6], [4, 5, 6, 4], [0, 2, 3, 5], [6, 5, 4, 2], [2, 4, 6, 7]],
      filterCutoff: 1900,
      filterSweep: 380,
      chimeMs: [1400, 2400],
      name: ["Alpha", "Alpha"],
      label: ["Alpha · 10 Hz", "Alpha · 10 Hz"],
      shortLabel: ["Alpha 10Hz", "Alpha 10Hz"],
      badge: ["10 Hz", "10 Hz"],
      desc: [
        "Calm lucid, focalizare lină, citit și lucru creativ peste zi · acord luminos C6 + 256/266 Hz",
        "Calm alertness, smooth focus, reading & daytime creative work · bright C6 pad + 256/266 Hz"
      ],
      when: [
        "Ideal dimineața, la citit, jurnal și blocuri de concentrare",
        "Best in the morning, for reading, journaling, and focus blocks"
      ]
    }
  };

  var ICONS = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5L8 5.5z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>',
    vol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 010 7"/><path d="M18.5 5.5a9 9 0 010 13"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0 2 3 2 0"/></svg>'
  };

  function loadPrefs() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        return {
          mode: (p.mode === "alpha" || p.mode === "theta") ? p.mode : "theta",
          volume: typeof p.volume === "number" && !isNaN(p.volume) ? Math.max(0.05, Math.min(1, p.volume)) : 0.65
        };
      }
    } catch (e) {}
    return { mode: "theta", volume: 0.75 };
  }

  function savePrefs(p) {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
  }

  var prefs = loadPrefs();
  var ctx = null;
  var playing = false;
  var activeScene = null;
  var listeners = [];
  var phraseIdx = 0;
  var noteStep = 0;

  function getState() {
    var m = MODES[prefs.mode] || MODES.theta;
    return {
      playing: playing,
      mode: m.id,
      hz: m.hz,
      volume: prefs.volume,
      meta: m
    };
  }

  function emit() {
    var st = getState();
    listeners.forEach(function (fn) {
      try { fn(st); } catch (e) {}
    });
  }

  function updateMediaSession(isPlaying) {
    try {
      if (!("mediaSession" in navigator)) return;
      var m = MODES[prefs.mode] || MODES.theta;
      var isEn = (document.documentElement.lang || "ro").slice(0, 2) === "en";
      if (isPlaying) {
        if (typeof global.MediaMetadata === "function") {
          navigator.mediaSession.metadata = new global.MediaMetadata({
            title: "Arhitectura Zilei · " + m.label[isEn ? 1 : 0],
            artist: isEn ? "Melodious binaural frequencies" : "Frecvențe melodioase binaurale",
            album: "Arhitectura Zilei"
          });
        }
        navigator.mediaSession.playbackState = "playing";
        navigator.mediaSession.setActionHandler("pause", function () { stop(); });
        navigator.mediaSession.setActionHandler("stop", function () { stop(); });
        navigator.mediaSession.setActionHandler("play", function () { start(prefs.mode); });
      } else {
        navigator.mediaSession.playbackState = "paused";
      }
    } catch (e) {}
  }

  function holdGainAt(param, now) {
    if (typeof param.cancelAndHoldAtTime === "function") {
      param.cancelAndHoldAtTime(now);
    } else {
      var cur = Math.max(0.0001, param.value);
      param.cancelScheduledValues(now);
      param.setValueAtTime(cur, now);
    }
  }

  function ensureContext() {
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      if (navigator.audioSession && navigator.audioSession.type !== "playback") {
        navigator.audioSession.type = "playback";
      }
    } catch (e) {}
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return null; }
    }
    // Reia atât "suspended", cât și starea "interrupted" din iOS Safari (după apel/Siri/ecran blocat)
    if (ctx.state !== "running" && typeof ctx.resume === "function") {
      try {
        var res = ctx.resume();
        if (res && typeof res.catch === "function") res.catch(function () {});
      } catch (e) {}
    }
    return ctx;
  }

  function teardownScene(scene, immediate) {
    if (!scene || scene.cleaned) return;
    if (scene.chimeTimer) {
      clearTimeout(scene.chimeTimer);
      scene.chimeTimer = null;
    }
    scene.stopped = true;

    var doClean = function () {
      if (scene.cleaned) return;
      scene.cleaned = true;
      (scene.oscillators || []).forEach(function (o) {
        try { o.stop(); } catch (e) {}
        try { o.disconnect(); } catch (e) {}
      });
      (scene.disconnects || []).forEach(function (n) {
        try { n.disconnect(); } catch (e) {}
      });
    };

    if (!immediate && ctx && scene.master) {
      var now = ctx.currentTime;
      try {
        holdGainAt(scene.master.gain, now);
        scene.master.gain.linearRampToValueAtTime(0.0001, now + 0.48);
      } catch (e) {}
      setTimeout(doClean, 560);
    } else {
      doClean();
    }
  }

  function buildSoundscape(modeId) {
    var ac = ensureContext();
    if (!ac) return null;
    var m = MODES[modeId] || MODES.theta;
    var now = ac.currentTime;

    var oscs = [];
    var disc = [];

    // Limitator/compresor blând pe ieșire: sunet clar și plin pe difuzoare fără clipping
    var outNode = ac.destination;
    if (typeof ac.createDynamicsCompressor === "function") {
      var comp = ac.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-8, now);
      comp.knee.setValueAtTime(14, now);
      comp.ratio.setValueAtTime(4, now);
      comp.attack.setValueAtTime(0.012, now);
      comp.release.setValueAtTime(0.22, now);
      comp.connect(ac.destination);
      outNode = comp;
      disc.push(comp);
    }

    // Master gain clar audibil (-15..-12 dBFS RMS la volum implicit, fade-in rapid 0.35s)
    var master = ac.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(prefs.volume * 0.98, now + 0.35);
    master.connect(outNode);
    disc.push(master);

    // 1. Filtru cald low-pass pentru pad & melodie (1.45-1.9 kHz: cald dar clar pe orice difuzor de laptop/telefon)
    var padFilter = ac.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.setValueAtTime(m.filterCutoff, now);
    padFilter.Q.setValueAtTime(0.7, now);
    padFilter.connect(master);
    disc.push(padFilter);

    // LFO lent de respirație pe filtru (~10 secunde/ciclu -> mișcare organică vie)
    var filterLfo = ac.createOscillator();
    var filterLfoGain = ac.createGain();
    filterLfo.type = "sine";
    filterLfo.frequency.setValueAtTime(0.1, now);
    filterLfoGain.gain.setValueAtTime(m.filterSweep || 320, now);
    filterLfo.connect(filterLfoGain);
    filterLfoGain.connect(padFilter.frequency);
    filterLfo.start(now);
    oscs.push(filterLfo);
    disc.push(filterLfoGain);

    // 2. Pad armonic cald (5 voci subtile detunate ușor pentru efect de cor/sintetizator ambient)
    var padBus = ac.createGain();
    padBus.gain.setValueAtTime(0.46, now);
    padBus.connect(padFilter);
    disc.push(padBus);

    m.padFreqs.forEach(function (freq, idx) {
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = idx % 2 === 0 ? "triangle" : "sine";
      o.frequency.setValueAtTime(freq, now);
      o.detune.setValueAtTime((idx - 2) * 5.0, now);
      g.gain.setValueAtTime(idx === 1 ? 0.24 : 0.17, now);

      var vLfo = ac.createOscillator();
      var vLfoG = ac.createGain();
      vLfo.type = "sine";
      vLfo.frequency.setValueAtTime(0.06 + idx * 0.019, now);
      vLfoG.gain.setValueAtTime(0.045, now);
      vLfo.connect(vLfoG);
      vLfoG.connect(g.gain);
      vLfo.start(now);

      o.connect(g);
      g.connect(padBus);
      o.start(now);
      oscs.push(o, vLfo);
      disc.push(g, vLfoG);
    });

    // 3. Strat binaural stereo pur (Theta 6 Hz / Alpha 10 Hz) + puls izocronic blând audibil și pe difuzor
    var binBus = ac.createGain();
    binBus.gain.setValueAtTime(0.24, now);

    var isoLfo = ac.createOscillator();
    var isoGain = ac.createGain();
    isoLfo.type = "sine";
    isoLfo.frequency.setValueAtTime(m.hz, now);
    isoGain.gain.setValueAtTime(0.04, now);
    isoLfo.connect(isoGain);
    isoGain.connect(binBus.gain);
    isoLfo.start(now);
    oscs.push(isoLfo);
    disc.push(isoGain, binBus);

    var binFilter = ac.createBiquadFilter();
    binFilter.type = "lowpass";
    binFilter.frequency.setValueAtTime(520, now);
    binBus.connect(binFilter);
    binFilter.connect(master);
    disc.push(binFilter);

    var oscL = ac.createOscillator();
    var oscR = ac.createOscillator();
    oscL.type = "sine";
    oscR.type = "sine";
    oscL.frequency.setValueAtTime(m.carrierL, now);
    oscR.frequency.setValueAtTime(m.carrierR, now);

    if (typeof ac.createStereoPanner === "function") {
      var panL = ac.createStereoPanner();
      var panR = ac.createStereoPanner();
      panL.pan.setValueAtTime(-0.84, now);
      panR.pan.setValueAtTime(0.84, now);
      oscL.connect(panL);
      oscR.connect(panR);
      panL.connect(binBus);
      panR.connect(binBus);
      disc.push(panL, panR);
    } else if (typeof ac.createChannelMerger === "function") {
      var merger = ac.createChannelMerger(2);
      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(binBus);
      disc.push(merger);
    } else {
      oscL.connect(binBus);
      oscR.connect(binBus);
    }
    oscL.start(now);
    oscR.start(now);
    oscs.push(oscL, oscR);

    // 4. Bus melodic bogat cu ecou stereo cald (note tip harpă/kalimba moale, clare și pe laptop)
    var melBus = ac.createGain();
    melBus.gain.setValueAtTime(0.75, now);
    var delay = ac.createDelay(1.2);
    delay.delayTime.setValueAtTime(modeId === "theta" ? 0.48 : 0.38, now);
    var fb = ac.createGain();
    fb.gain.setValueAtTime(0.38, now);
    var echoFilter = ac.createBiquadFilter();
    echoFilter.type = "lowpass";
    echoFilter.frequency.setValueAtTime(1600, now);

    melBus.connect(master);
    melBus.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(fb);
    fb.connect(delay);
    echoFilter.connect(master);
    disc.push(melBus, delay, fb, echoFilter);

    var scene = {
      master: master,
      melBus: melBus,
      oscillators: oscs,
      disconnects: disc,
      chimeTimer: null,
      stopped: false,
      cleaned: false
    };

    function playNote(freq, delaySec, amp, panVal) {
      if (scene.stopped || !ctx) return;
      var t0 = ctx.currentTime + (delaySec || 0);
      var o1 = ctx.createOscillator();
      var o2 = ctx.createOscillator();
      var g1 = ctx.createGain();
      var g2 = ctx.createGain();
      o1.type = "sine";
      o2.type = "triangle";
      o1.frequency.setValueAtTime(freq, t0);
      o2.frequency.setValueAtTime(freq * 2, t0);

      var a = amp || 0.24;
      g1.gain.setValueAtTime(0.0001, t0);
      g1.gain.linearRampToValueAtTime(a, t0 + 0.08);
      g1.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.4);

      g2.gain.setValueAtTime(0.0001, t0);
      g2.gain.linearRampToValueAtTime(a * 0.28, t0 + 0.05);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);

      var target = scene.melBus;
      var panner = null;
      if (typeof ctx.createStereoPanner === "function") {
        panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(panVal || 0, t0);
        panner.connect(scene.melBus);
        target = panner;
      }

      o1.connect(g1);
      o2.connect(g2);
      g1.connect(target);
      g2.connect(target);

      o1.start(t0);
      o2.start(t0);
      o1.stop(t0 + 4.1);
      o2.stop(t0 + 2.1);
      o1.onended = function () {
        try { o1.disconnect(); g1.disconnect(); if (panner) panner.disconnect(); } catch (e) {}
      };
      o2.onended = function () {
        try { o2.disconnect(); g2.disconnect(); } catch (e) {}
      };
    }

    // Motive melodice pentatonice blânde (cu respirație între fraze; nu programează note cât contextul e suspendat)
    function triggerChime() {
      if (scene.stopped || !playing || !ctx || activeScene !== scene) return;
      if (ctx.state === "running") {
        var phrases = m.phrases;
        var ph = phrases[phraseIdx % phrases.length];
        var poolIdx = ph[noteStep % ph.length];
        var f = m.melodyPool[poolIdx % m.melodyPool.length];
        var pan = ((noteStep % 3) - 1) * 0.35; // stânga ușor, centru, dreapta ușor

        playNote(f, 0, 0.24, pan);
        // Din când în când, un ecou armonic pentru căldură melodică
        if (noteStep === ph.length - 1) {
          var harmIdx = (poolIdx + 2) % m.melodyPool.length;
          playNote(m.melodyPool[harmIdx], 0.45, 0.14, -pan);
        }

        noteStep++;
        var endOfPhrase = noteStep >= ph.length;
        if (endOfPhrase) {
          noteStep = 0;
          phraseIdx = (phraseIdx + 1 + Math.floor(Math.random() * 2)) % phrases.length;
        }

        var minMs = m.chimeMs[0];
        var maxMs = m.chimeMs[1];
        var nextMs = endOfPhrase
          ? maxMs + Math.round(Math.random() * 900)
          : Math.round(minMs * 0.65) + Math.round(Math.random() * (maxMs - minMs) * 0.45);
        scene.chimeTimer = setTimeout(triggerChime, nextMs);
      } else {
        scene.chimeTimer = setTimeout(triggerChime, 800);
      }
    }

    // Prima notă caldă intră imediat la 180 ms; dacă AudioContext se deblochează async, reluăm automat
    scene.chimeTimer = setTimeout(triggerChime, 180);
    if (ac.state !== "running" && typeof ac.resume === "function") {
      try {
        var rp = ac.resume();
        if (rp && typeof rp.then === "function") {
          rp.then(function () {
            if (!scene.stopped && playing && activeScene === scene) {
              var tNow = ac.currentTime;
              try {
                holdGainAt(master.gain, tNow);
                master.gain.linearRampToValueAtTime(prefs.volume * 0.98, tNow + 0.3);
              } catch (e) {}
            }
          }).catch(function () {});
        }
      } catch (e) {}
    }
    return scene;
  }

  function start(modeId) {
    if (modeId === "theta" || modeId === "alpha") {
      prefs.mode = modeId;
      savePrefs(prefs);
    }
    var prev = activeScene;
    activeScene = null;
    if (prev) teardownScene(prev, false); // crossfade lin, zero click

    var next = buildSoundscape(prefs.mode);
    activeScene = next;
    playing = !!next;
    updateMediaSession(playing);
    emit();
    return playing;
  }

  function stop() {
    playing = false;
    var prev = activeScene;
    activeScene = null;
    if (prev) teardownScene(prev, false);
    updateMediaSession(false);
    emit();
  }

  function toggle() {
    if (playing) {
      stop();
      return false;
    }
    return start(prefs.mode);
  }

  function setMode(modeId, autoStartIfStopped) {
    if (modeId !== "theta" && modeId !== "alpha") return;
    var changed = prefs.mode !== modeId;
    prefs.mode = modeId;
    savePrefs(prefs);
    if (playing) {
      if (changed) start(modeId);
      else emit();
    } else if (autoStartIfStopped) {
      start(modeId);
    } else {
      emit();
    }
  }

  function setVolume(vol) {
    var num = Number(vol);
    var v = Math.max(0.05, Math.min(1, isNaN(num) ? 0.75 : num));
    prefs.volume = v;
    savePrefs(prefs);
    if (playing && ctx && activeScene && activeScene.master) {
      try {
        var now = ctx.currentTime;
        holdGainAt(activeScene.master.gain, now);
        activeScene.master.gain.setTargetAtTime(v * 0.98, now, 0.08);
      } catch (e) {}
    }
    emit();
  }

  function subscribe(fn) {
    if (typeof fn === "function") listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (x) { return x !== fn; });
    };
  }

  /* =========================================================
     UI 1: Control compact sus (1-clic Pornire/Oprire + Theta/Alpha + Volum)
     ========================================================= */
  var popOutsideBound = false;
  function closeAllPopovers(exceptEl) {
    document.querySelectorAll(".az-aud-pop").forEach(function (p) {
      if (p !== exceptEl) p.hidden = true;
    });
    document.querySelectorAll(".az-aud-volbtn").forEach(function (b) {
      var pop = b.parentNode && b.parentNode.querySelector(".az-aud-pop");
      b.setAttribute("aria-expanded", pop && !pop.hidden ? "true" : "false");
    });
  }

  function mountTopControl(slot, opts) {
    if (!slot) return null;
    opts = opts || {};
    if (slot._azAudioHandle) {
      slot._azAudioHandle.setOpts(opts);
      slot._azAudioHandle.sync();
      return slot._azAudioHandle;
    }
    var curOpts = opts;
    var getLang = function () { return (curOpts && curOpts.getLang) ? curOpts.getLang() : "ro"; };

    if (!popOutsideBound) {
      popOutsideBound = true;
      document.addEventListener("click", function (e) {
        if (!e.target.closest || !e.target.closest(".az-aud-volwrap")) {
          closeAllPopovers(null);
        }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeAllPopovers(null);
      });
    }

    var wrap = slot.querySelector(".az-audio-ctl");
    if (!wrap) {
      slot.innerHTML = "";
      wrap = document.createElement("div");
      wrap.className = "az-audio-ctl";
      wrap.innerHTML =
        '<button type="button" class="az-aud-play" aria-pressed="false">' +
          '<span class="az-aud-ico"></span>' +
          '<span class="az-aud-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '<span class="az-aud-txt"></span>' +
        '</button>' +
        '<div class="az-aud-modes" role="group">' +
          '<button type="button" class="az-aud-m" data-mode="theta">Theta <span class="mono">6Hz</span></button>' +
          '<button type="button" class="az-aud-m" data-mode="alpha">Alpha <span class="mono">10Hz</span></button>' +
        '</div>' +
        '<div class="az-aud-volwrap">' +
          '<button type="button" class="az-aud-volbtn" aria-expanded="false">' + ICONS.vol + '</button>' +
          '<div class="az-aud-pop" hidden>' +
            '<div class="az-aud-pop-head"><b class="az-aud-pop-title"></b><span class="mono az-aud-pct"></span></div>' +
            '<input type="range" class="az-aud-range" min="5" max="100" step="1">' +
            '<p class="az-aud-pop-desc"></p>' +
          '</div>' +
        '</div>';
      slot.appendChild(wrap);

      var playBtn = wrap.querySelector(".az-aud-play");
      playBtn.onclick = function () {
        var L = getLang() === "en" ? 1 : 0;
        if (!isSupported()) {
          if (curOpts && curOpts.toast) {
            curOpts.toast(L ? "Web Audio is not supported in this browser" : "Browserul nu suportă redarea audio Web Audio");
          }
          return;
        }
        var nowOn = toggle();
        if (curOpts && curOpts.toast) {
          var st = getState();
          curOpts.toast(nowOn
            ? (L ? ("Playing " + st.meta.label[1]) : ("Redare pornită: " + st.meta.label[0]))
            : (L ? "Ambient sound stopped" : "Frecvență oprită"));
        }
      };

      wrap.querySelectorAll(".az-aud-m").forEach(function (mb) {
        mb.onclick = function () {
          var L = getLang() === "en" ? 1 : 0;
          var targetMode = mb.dataset.mode;
          if (!isSupported()) {
            setMode(targetMode, false);
            if (curOpts && curOpts.toast) {
              curOpts.toast(L ? "Web Audio is not supported in this browser" : "Browserul nu suportă redarea audio Web Audio");
            }
            return;
          }
          var wasPlaying = playing;
          // Un singur clic pe Theta 6Hz sau Alpha 10Hz pornește direct frecvența (sau comută lin dacă deja cântă)
          setMode(targetMode, true);
          if (curOpts && curOpts.toast) {
            curOpts.toast(wasPlaying
              ? (L ? ("Switched to " + MODES[targetMode].label[1]) : ("Comutat pe " + MODES[targetMode].label[0]))
              : (L ? ("Playing " + MODES[targetMode].label[1]) : ("Redare pornită: " + MODES[targetMode].label[0])));
          }
        };
      });

      var volBtn = wrap.querySelector(".az-aud-volbtn");
      var pop = wrap.querySelector(".az-aud-pop");
      volBtn.onclick = function (e) {
        e.stopPropagation();
        var willOpen = pop.hidden;
        closeAllPopovers(willOpen ? pop : null);
        pop.hidden = !willOpen;
        volBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      };

      var range = wrap.querySelector(".az-aud-range");
      range.oninput = function () {
        setVolume(Number(range.value) / 100);
      };
    }

    function sync() {
      if (!document.body.contains(wrap)) return;
      var L = getLang() === "en" ? 1 : 0;
      var st = getState();
      wrap.classList.toggle("is-playing", st.playing);

      var playBtn = wrap.querySelector(".az-aud-play");
      playBtn.setAttribute("aria-pressed", st.playing ? "true" : "false");
      playBtn.querySelector(".az-aud-ico").innerHTML = st.playing ? ICONS.stop : ICONS.play;
      playBtn.querySelector(".az-aud-txt").textContent = st.playing
        ? (L ? "Stop" : "Oprește")
        : (L ? "Play" : "Pornește");
      var playTip = st.playing
        ? (L ? ("Stop " + st.meta.label[1] + " (click or M)") : ("Oprește " + st.meta.label[0] + " (clic sau M)"))
        : (L ? ("Play melodious " + st.meta.label[1] + " (1 click or M)") : ("Pornește frecvența melodioasă " + st.meta.label[0] + " (1 clic sau M)"));
      playBtn.title = playTip;
      playBtn.setAttribute("aria-label", playTip);

      var modesBox = wrap.querySelector(".az-aud-modes");
      modesBox.setAttribute("aria-label", L ? "Brainwave frequency" : "Frecvență melodioasă");
      wrap.querySelectorAll(".az-aud-m").forEach(function (mb) {
        var on = mb.dataset.mode === st.mode;
        mb.classList.toggle("active", on);
        mb.setAttribute("aria-pressed", on ? "true" : "false");
        mb.title = MODES[mb.dataset.mode].desc[L];
      });

      var volBtn = wrap.querySelector(".az-aud-volbtn");
      var volLabel = L ? "Sound volume & info" : "Volum și detalii frecvență";
      volBtn.title = volLabel;
      volBtn.setAttribute("aria-label", volLabel);

      var pct = Math.round(st.volume * 100);
      wrap.querySelector(".az-aud-pop-title").textContent = st.meta.label[L];
      wrap.querySelector(".az-aud-pct").textContent = pct + "%";
      var range = wrap.querySelector(".az-aud-range");
      if (String(range.value) !== String(pct)) range.value = String(pct);
      range.setAttribute("aria-label", L ? "Ambient sound volume" : "Volum frecvență ambientală");
      wrap.querySelector(".az-aud-pop-desc").textContent =
        st.meta.desc[L] + " · " + (L ? "Works on speakers; stereo headphones unlock pure binaural beats." : "Se aude plăcut și pe difuzor; cu căști stereo activează efectul binaural pur.");
    }

    var unsub = subscribe(sync);
    sync();
    var handle = {
      sync: sync,
      setOpts: function (o) { curOpts = o || {}; },
      destroy: function () { unsub(); delete slot._azAudioHandle; }
    };
    slot._azAudioHandle = handle;
    return handle;
  }

  /* =========================================================
     UI 2: Card complet în Instrumente (Theta & Alpha melodioase)
     ========================================================= */
  function mountCard(container, opts) {
    if (!container) return null;
    opts = opts || {};
    if (container._azAudioCardHandle) {
      container._azAudioCardHandle.setOpts(opts);
      container._azAudioCardHandle.sync();
      return container._azAudioCardHandle;
    }
    var curOpts = opts;
    var getLang = function () { return (curOpts && curOpts.getLang) ? curOpts.getLang() : "ro"; };

    var card = container.querySelector(".az-aud-card");
    if (!card) {
      container.innerHTML = "";
      card = document.createElement("div");
      card.className = "az-aud-card";
      card.innerHTML =
        '<div class="az-aud-card-top">' +
          '<div>' +
            '<p class="eyebrow az-aud-c-eyebrow"></p>' +
            '<h3 class="az-aud-c-title"></h3>' +
            '<p class="az-aud-card-sub"></p>' +
          '</div>' +
          '<div class="az-aud-card-cta">' +
            '<button type="button" class="btn primary az-aud-bigbtn" aria-pressed="false">' +
              '<span class="az-aud-big-ico"></span>' +
              '<span class="az-aud-big-txt"></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="az-aud-grid">' +
          ["theta", "alpha"].map(function (id) {
            return '<button type="button" class="az-aud-opt" data-mode="' + id + '" aria-pressed="false">' +
              '<div class="az-aud-opt-head">' +
                '<span class="az-aud-opt-ico">' + ICONS.wave + '</span>' +
                '<b class="az-aud-opt-name"></b>' +
                '<span class="az-aud-opt-pill mono"></span>' +
              '</div>' +
              '<p class="az-aud-opt-desc"></p>' +
              '<small class="az-aud-opt-when"></small>' +
            '</button>';
          }).join("") +
        '</div>' +
        '<div class="az-aud-card-foot">' +
          '<label class="az-aud-volbar">' +
            '<span class="az-aud-vol-lab"></span>' +
            '<input type="range" class="az-aud-card-range" min="5" max="100" step="1">' +
            '<span class="mono az-aud-card-pct"></span>' +
          '</label>' +
          '<span class="az-aud-tip"></span>' +
        '</div>';
      container.appendChild(card);

      card.querySelector(".az-aud-bigbtn").onclick = function () {
        var L = getLang() === "en" ? 1 : 0;
        if (!isSupported()) {
          if (curOpts && curOpts.toast) {
            curOpts.toast(L ? "Web Audio is not supported in this browser" : "Browserul nu suportă redarea audio Web Audio");
          }
          return;
        }
        toggle();
      };
      card.querySelectorAll(".az-aud-opt").forEach(function (btn) {
        btn.onclick = function () {
          var L = getLang() === "en" ? 1 : 0;
          if (!isSupported()) {
            setMode(btn.dataset.mode, false);
            if (curOpts && curOpts.toast) {
              curOpts.toast(L ? "Web Audio is not supported in this browser" : "Browserul nu suportă redarea audio Web Audio");
            }
            return;
          }
          setMode(btn.dataset.mode, true);
        };
      });
      var rng = card.querySelector(".az-aud-card-range");
      rng.oninput = function () { setVolume(Number(rng.value) / 100); };
    }

    function sync() {
      if (!document.body.contains(card)) return;
      var L = getLang() === "en" ? 1 : 0;
      var st = getState();
      var pct = Math.round(st.volume * 100);

      card.classList.toggle("is-playing", st.playing);
      card.querySelector(".az-aud-c-eyebrow").textContent = L
        ? "100% offline Web Audio · 1-click ambient soundscape"
        : "100% offline · peisaj sonor melodios dintr-un clic";
      card.querySelector(".az-aud-c-title").textContent = L
        ? "Melodious Theta (6 Hz) & Alpha (10 Hz) Frequencies"
        : "Frecvențe melodioase Theta (6 Hz) & Alpha (10 Hz)";
      card.querySelector(".az-aud-card-sub").textContent = L
        ? "Warm harmonic chords, delicate pentatonic chimes, and clean binaural frequencies you can start or stop in one click — while reading, breathing, visualizing, or preparing for sleep."
        : "Acorduri armonice calde, note pentatonice delicate și frecvențe binaurale curate pe care le poți porni sau opri dintr-un clic — în timp ce citești, respiri, vizualizezi sau te pregătești de somn.";

      var bigBtn = card.querySelector(".az-aud-bigbtn");
      bigBtn.setAttribute("aria-pressed", st.playing ? "true" : "false");
      bigBtn.querySelector(".az-aud-big-ico").innerHTML = st.playing ? ICONS.stop : ICONS.play;
      bigBtn.querySelector(".az-aud-big-txt").textContent = st.playing
        ? (L ? ("Stop · " + st.meta.shortLabel[1]) : ("Oprește · " + st.meta.shortLabel[0]))
        : (L ? ("Start · " + st.meta.shortLabel[1]) : ("Pornește · " + st.meta.shortLabel[0]));

      card.querySelectorAll(".az-aud-opt").forEach(function (btn) {
        var m = MODES[btn.dataset.mode];
        var active = st.mode === btn.dataset.mode;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
        btn.querySelector(".az-aud-opt-name").textContent = m.label[L];
        btn.querySelector(".az-aud-opt-pill").textContent = active
          ? (st.playing ? (L ? "LIVE" : "ACTIV") : (L ? "Selected" : "Selectat"))
          : (L ? "Play" : "Pornește");
        btn.querySelector(".az-aud-opt-desc").textContent = m.desc[L];
        btn.querySelector(".az-aud-opt-when").textContent = m.when[L];
      });

      card.querySelector(".az-aud-vol-lab").textContent = L ? "Volume" : "Volum";
      var rng = card.querySelector(".az-aud-card-range");
      if (String(rng.value) !== String(pct)) rng.value = String(pct);
      rng.setAttribute("aria-label", L ? "Ambient sound volume" : "Volum frecvență ambientală");
      card.querySelector(".az-aud-card-pct").textContent = pct + "%";
      card.querySelector(".az-aud-tip").textContent = L
        ? "Tip: stereo headphones give pure 6 Hz / 10 Hz binaural separation; speakers play the warm harmonic melody + subtle pulse."
        : "Recomandare: căștile stereo oferă separarea binaurală pură 6 Hz / 10 Hz; pe difuzor se aude melodia caldă + pulsul discret.";
    }

    var unsub = subscribe(sync);
    sync();
    var handle = {
      render: sync,
      sync: sync,
      setOpts: function (o) { curOpts = o || {}; },
      destroy: function () { unsub(); delete container._azAudioCardHandle; }
    };
    container._azAudioCardHandle = handle;
    return handle;
  }

  function isSupported() {
    return !!(global.AudioContext || global.webkitAudioContext);
  }

  global.addEventListener("pagehide", function () {
    playing = false;
    var s = activeScene;
    activeScene = null;
    if (s) teardownScene(s, true);
    updateMediaSession(false);
    emit();
  });

  global.AZAudio = {
    MODES: MODES,
    isSupported: isSupported,
    start: start,
    stop: stop,
    toggle: toggle,
    setMode: setMode,
    setVolume: setVolume,
    getState: getState,
    subscribe: subscribe,
    mountTopControl: mountTopControl,
    mountCard: mountCard
  };
})(window);
