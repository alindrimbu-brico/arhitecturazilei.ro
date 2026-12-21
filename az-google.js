/* =========================================================
   Arhitectura Zilei — Logare cu Google (model Bricolando),
   Sincronizare Google Drive appDataFolder & Google Calendar API
   ========================================================= */
(function (global) {
  "use strict";

  var SESSION_KEY = "az-google-session.v1";
  var STATE_KEY = "az-google-oauth-state";
  var PROFILE_KEY = "az-google-profile.v1";

  // SVG oficial Google în 4 culori (identic cu Bricolando bricolando-logare-google.php)
  var GOOGLE_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true" focusable="false">' +
    '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
    '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
    '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
    '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>' +
    "</svg>";

  var TXT = {
    continueGoogle: ["Continuă cu Google", "Continue with Google"],
    topGoogle: ["Google", "Google"],
    accountTitle: ["Contul tău Google", "Your Google account"],
    signInLead: [
      "Intri dintr-un clic, fără parolă. Îți sincronizezi programul personalizat, bifele și jurnalul între site și aplicația de pe telefon și îți poți lega automat rutina la Google Calendar.",
      "Sign in with one click, no password. Sync your personalized routine, checkmarks and journal across web and phone app, and connect your schedule to Google Calendar automatically."
    ],
    syncEyebrow: ["Google Calendar · sincronizare automată", "Google Calendar · automatic sync"],
    syncTitleOff: ["Leagă programul tău automat la Google Calendar", "Link your schedule to Google Calendar automatically"],
    syncSubOff: [
      "Dintr-un clic creăm un calendar separat numit „Arhitectura Zilei” (fără să atingem calendarul tău personal) și trimitem automat activitățile bifate mai jos, cu alarme pe telefon și ceas.",
      "One click creates a separate 'Arhitectura Zilei' calendar (without touching your personal calendar) and automatically syncs your checked activities below with phone and watch reminders."
    ],
    syncTitleOn: ["Legat la Google Calendar · „Arhitectura Zilei”", "Linked to Google Calendar · 'Arhitectura Zilei'"],
    syncSubOn: [
      "Orice modificare din editor (bife, ore, activități noi sau eliminate) se actualizează curat în calendarul tău secundar, fără dubluri.",
      "Any edit in the schedule tool (checkmarks, times, added or removed activities) updates cleanly in your secondary calendar with no duplicates."
    ],
    btnConnectCal: ["Leagă automat la Google Calendar", "Connect Google Calendar automatically"],
    btnSyncNow: ["Sincronizează acum", "Sync now"],
    btnSyncing: ["Se sincronizează ({c}/{t})...", "Syncing ({c}/{t})..."],
    btnOpenCal: ["Deschide Google Calendar ↗", "Open Google Calendar ↗"],
    btnDisconnectCal: ["Deconectează calendarul", "Disconnect calendar"],
    btnDeleteCalConfirm: ["Șterge și calendarul din Google?", "Also delete calendar in Google?"],
    btnKeepCal: ["Păstrează evenimentele, doar deconectează", "Keep events, just disconnect"],
    btnRemoveCal: ["Șterge calendarul „Arhitectura Zilei”", "Delete 'Arhitectura Zilei' calendar"],
    autoSyncLab: ["Sincronizează automat după modificări", "Auto-sync after edits"],
    lastSync: ["Ultima sincronizare: {t} · {n} activități", "Last sync: {t} · {n} activities"],
    dirtyBadge: ["Ai modificări nesincronizate · apasă «Sincronizează acum»", "Unsynced changes · click 'Sync now'"],
    expiredBadge: ["Sesiunea Google a expirat · apasă «Sincronizează acum» pentru reconectare rapidă", "Google session expired · click 'Sync now' for quick reconnect"],
    cloudSynced: ["Starea salvată în Google Drive (privat): {t}", "State saved in private Google Drive: {t}"],
    cloudNotSynced: ["Sincronizare cloud activă (Google Drive privat)", "Cloud sync ready (private Google Drive)"],
    syncCloudNow: ["Sincronizează acum", "Sync now"],
    signOut: ["Deconectare", "Sign out"],
    phoneTip: [
      "Sfat pentru telefon și ceas: deschide aplicația Google Calendar → meniu (≡) → verifică să fie bifat calendarul „Arhitectura Zilei” ca notificările să sune pe telefon.",
      "Phone & watch tip: open the Google Calendar app → menu (≡) → make sure the 'Arhitectura Zilei' calendar is checked so reminders ring on your phone."
    ],
    inAppWarn: [
      "Google nu permite logarea din browserul integrat al aplicațiilor (Facebook, Instagram, TikTok). Deschide arhitecturazilei.ro în Chrome sau Safari pentru a te conecta cu Google. Până atunci poți personaliza programul și descărca fișierul .ics.",
      "Google blocks sign-in inside in-app browsers (Facebook, Instagram, TikTok). Open arhitecturazilei.ro in Chrome or Safari to sign in with Google. You can still customize your schedule and download the .ics file."
    ],
    iosStandaloneWarn: [
      "Pe iPhone/iPad, aplicația instalată pe ecranul principal izolează sesiunile Google. Deschide arhitecturazilei.ro în Safari ca să te conectezi cu Google și să legi calendarul; până atunci poți personaliza programul și descărca fișierul .ics.",
      "On iPhone/iPad, home-screen web apps isolate Google login sessions. Open arhitecturazilei.ro in Safari to sign in with Google and link your calendar; meanwhile you can customize your schedule and download the .ics file."
    ],
    errRedirectState: [
      "Sesiunea de redirecționare Google nu a putut fi verificată (browserul a golit starea temporară). Încearcă din nou într-o filă normală Chrome sau Safari.",
      "The Google redirect session could not be verified (the browser cleared temporary state). Please try again in a normal Chrome or Safari tab."
    ],
    cloudExpired: [
      "Sesiunea Google Drive a expirat · apasă «Sincronizează acum» pentru reconectare",
      "Google Drive session expired · click 'Sync now' to reconnect"
    ],
    offlineWarn: [
      "Ești offline. Programul și bifele rămân salvate local și se vor sincroniza când revii online.",
      "You are offline. Your schedule and checkmarks stay saved locally and will sync once you are back online."
    ],
    noClientIdWarn: [
      "Logarea cu Google și sincronizarea automată sunt instalate și pregătite. Activarea finală așteaptă cheia OAuth Google Cloud a domeniului arhitecturazilei.ro. Între timp poți personaliza întregul program și îl poți descărca instant ca fișier .ics pentru Google Calendar.",
      "Google Sign-In and automatic Calendar sync are installed and ready. Final activation awaits the Google Cloud OAuth Client ID for arhitecturazilei.ro. Meanwhile you can customize your entire schedule and download it instantly as an .ics file."
    ],
    gisBlocked: [
      "Scriptul de autentificare Google nu s-a putut încărca (verifică conexiunea sau un ad-blocker care blochează accounts.google.com).",
      "Google Sign-In script could not load (check your internet connection or an ad-blocker blocking accounts.google.com)."
    ],
    errCancelled: ["Autentificarea Google a fost anulată. Datele tale rămân salvate local.", "Google sign-in was cancelled. Your data remains saved locally."],
    errPopup: ["Browserul a blocat fereastra Google. Încercăm varianta cu redirecționare în aceeași pagină...", "Browser blocked the Google popup. Switching to same-tab redirect..."],
    errScopeDenied: ["Nu ai bifat permisiunea pentru calendarul secundar Google. Apasă din nou și bifează caseta Calendar pentru sincronizare automată.", "Secondary Google Calendar permission was not granted. Click again and allow Calendar access for automatic sync."],
    errApi: ["Google Calendar nu a răspuns cum trebuie. Încearcă din nou peste câteva secunde.", "Google Calendar returned an error. Please try again in a few seconds."],
    errZeroItems: ["Nu ai nicio activitate bifată. Sincronizarea va goli calendarul „Arhitectura Zilei”. Apasă din nou dacă ești sigur.", "No activities are checked. Syncing will clear the 'Arhitectura Zilei' calendar. Click again to confirm."],
    toastLoggedIn: ["Conectat ca {name}", "Signed in as {name}"],
    toastLoggedOut: ["Te-ai deconectat. Datele locale au rămas în browser.", "Signed out. Local data remains in this browser."],
    toastCalSynced: ["Google Calendar sincronizat: {n} activități", "Google Calendar synced: {n} activities"],
    toastCalUnlinked: ["Calendarul a fost deconectat", "Calendar disconnected"],
    toastCalDeleted: ["Calendarul „Arhitectura Zilei” a fost șters din Google Calendar", "'Arhitectura Zilei' calendar deleted from Google Calendar"],
    toastCloudDone: ["Starea a fost sincronizată cu contul Google", "State synced with your Google account"],
    privacyLink: ["Politică de confidențialitate", "Privacy policy"],
    termsLink: ["Termeni", "Terms"],
    fallbackIcs: ["Sau folosește fișierul .ics (Apple Calendar / offline):", "Or use the .ics file (Apple Calendar / offline):"]
  };

  function tr(key, lang, vars) {
    var v = TXT[key];
    var s = Array.isArray(v) ? v[lang === "en" ? 1 : 0] : String(v || key);
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) {
          s = s.split("{" + k + "}").join(vars[k]);
        }
      }
    }
    return s;
  }

  function isInAppBrowser() {
    var u = navigator.userAgent || "";
    if (/FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|LinkedInApp|Line\/|GSA\/|; wv\)/.test(u)) return true;
    if (/iP(hone|ad|od)/.test(u) && /AppleWebKit/.test(u) && !/Safari/.test(u) && !document.fullscreenEnabled && !navigator.standalone) {
      return true;
    }
    return false;
  }

  function isIosStandalone() {
    var u = navigator.userAgent || "";
    var isIos = /iP(hone|ad|od)/.test(u) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var standalone = navigator.standalone === true || (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches);
    return isIos && standalone;
  }

  function fmtTimeShort(ts) {
    if (!ts) return "";
    var d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function simpleHash(obj) {
    var str = JSON.stringify(obj);
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  /* ---------- Stare internă de sesiune OAuth ---------- */
  var host = null; // { getState, setState, getLang, toast, onAuthChange, onCloudMerged }
  var session = {
    accessToken: null,
    expiresAt: 0,
    scopes: {},
    profile: null,
    syncing: false,
    progressCur: 0,
    progressTot: 0,
    dirtyCal: false,
    dirtyCloud: false,
    lastError: "",
    zeroWarnArmed: false,
    showDisconnectChoice: false,
    pulledCloudThisSession: false
  };
  var syncDebounceT = null;
  var cloudDebounceT = null;
  var lastSyncBarArgs = null;

  function loadPersistedSession() {
    try {
      var p = global.localStorage.getItem(PROFILE_KEY);
      if (p) session.profile = JSON.parse(p);
    } catch (e) {}
    try {
      var s = global.sessionStorage.getItem(SESSION_KEY);
      if (s) {
        var parsed = JSON.parse(s);
        if (parsed && parsed.accessToken && parsed.expiresAt > Date.now() + 30000) {
          session.accessToken = parsed.accessToken;
          session.expiresAt = parsed.expiresAt;
          session.scopes = parsed.scopes || {};
        }
      }
    } catch (e) {}
  }

  function persistSession() {
    try {
      if (session.profile) global.localStorage.setItem(PROFILE_KEY, JSON.stringify(session.profile));
      else global.localStorage.removeItem(PROFILE_KEY);
    } catch (e) {}
    try {
      if (session.accessToken && session.expiresAt > Date.now()) {
        global.sessionStorage.setItem(SESSION_KEY, JSON.stringify({
          accessToken: session.accessToken,
          expiresAt: session.expiresAt,
          scopes: session.scopes
        }));
      } else {
        global.sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (e) {}
  }

  function hasLiveToken(requiredScope) {
    if (!session.accessToken || Date.now() >= session.expiresAt - 15000) return false;
    if (!requiredScope) return true;
    return !!session.scopes[requiredScope];
  }

  function parseScopeSet(scopeStr) {
    var map = {};
    String(scopeStr || "").split(/\s+/).forEach(function (s) {
      if (s) map[s] = true;
    });
    return map;
  }

  function getLang() {
    return (host && host.getLang) ? host.getLang() : "ro";
  }

  function getClientId() {
    return (global.AZ_CONFIG && global.AZ_CONFIG.getGoogleClientId) ? global.AZ_CONFIG.getGoogleClientId() : "";
  }

  function toast(msg) {
    if (host && host.toast) host.toast(msg);
  }

  /* ---------- OAuth Redirect fallback (pentru popup blocat) ---------- */
  function normalizedRedirectUri() {
    var p = global.location.pathname || "/";
    if (p === "/en" || p === "/en/" || p === "/en/index.html") return global.location.origin + "/en/";
    if (p === "/calendar" || p === "/calendar/" || p === "/calendar/index.html") return global.location.origin + "/calendar/";
    if (p === "/index.html") return global.location.origin + "/index.html";
    return global.location.origin + "/";
  }

  function startRedirectOAuth(scopeStr, intent) {
    var cid = getClientId();
    if (!cid) return;
    var rnd = new Uint8Array(16);
    if (global.crypto && global.crypto.getRandomValues) global.crypto.getRandomValues(rnd);
    var st = Array.from(rnd).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("") + "." + (intent || "login");
    try {
      global.sessionStorage.setItem(STATE_KEY, st);
    } catch (e) {}
    var redirectUri = normalizedRedirectUri();
    var params = new URLSearchParams({
      client_id: cid,
      redirect_uri: redirectUri,
      response_type: "token",
      scope: scopeStr,
      include_granted_scopes: "true",
      state: st,
      prompt: "select_account"
    });
    if (session.profile && session.profile.email) {
      params.set("login_hint", session.profile.email);
    }
    global.location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + params.toString());
  }

  function consumeRedirectHash() {
    var h = global.location.hash || "";
    if (h.indexOf("access_token=") < 0 && h.indexOf("error=") < 0) return null;
    var params = new URLSearchParams(h.slice(1));
    var expected = null;
    try { expected = global.sessionStorage.getItem(STATE_KEY); } catch (e) {}
    try { global.sessionStorage.removeItem(STATE_KEY); } catch (e) {}
    // Ștergem imediat tokenul din bara de adresă
    try { global.history.replaceState(null, "", global.location.pathname + global.location.search); } catch (e) {}

    var err = params.get("error");
    if (err) return { error: err };
    var st = params.get("state");
    if (!expected || st !== expected) return { error: "state_mismatch" };
    var tok = params.get("access_token");
    var exp = parseInt(params.get("expires_in") || "3500", 10);
    var sc = params.get("scope") || "";
    var intent = (st.split(".")[1]) || "login";
    return { access_token: tok, expires_in: exp, scope: sc, intent: intent };
  }

  /* ---------- Cerere Token GIS (sincron din gestul clicului!) ---------- */
  function requestOAuthToken(scopeStr, intent, onSuccess) {
    var L = getLang();
    if (!navigator.onLine) {
      session.lastError = tr("offlineWarn", L);
      toast(session.lastError);
      refreshAllUI();
      return;
    }
    if (isInAppBrowser()) {
      session.lastError = tr("inAppWarn", L);
      openModal();
      return;
    }
    var cid = getClientId();
    if (!cid) {
      session.lastError = tr("noClientIdWarn", L);
      openModal();
      return;
    }

    // Pe iOS standalone SFSafariViewController izolează storage-ul -> informăm clar să deschidă în Safari
    if (isIosStandalone()) {
      session.lastError = tr("iosStandaloneWarn", L);
      openModal();
      return;
    }

    var g = global.google && global.google.accounts && global.google.accounts.oauth2;
    if (!g || typeof g.initTokenClient !== "function") {
      // Dacă GIS nu s-a încărcat (ad-blocker sau offline), încercăm redirect OAuth dacă utilizatorul e online
      session.lastError = tr("gisBlocked", L);
      toast(session.lastError);
      refreshAllUI();
      return;
    }

    session.lastError = "";
    var cfg = {
      client_id: cid,
      scope: scopeStr,
      include_granted_scopes: true,
      callback: function (resp) {
        if (!resp || resp.error) {
          session.lastError = resp && resp.error === "access_denied" ? tr("errCancelled", L) : tr("errApi", L);
          toast(session.lastError);
          refreshAllUI();
          return;
        }
        handleTokenReceived(resp, intent, onSuccess);
      },
      error_callback: function (err) {
        var typ = err && err.type ? err.type : "unknown";
        if (typ === "popup_failed_to_open") {
          toast(tr("errPopup", L));
          setTimeout(function () { startRedirectOAuth(scopeStr, intent); }, 350);
          return;
        }
        session.lastError = tr("errCancelled", L);
        toast(session.lastError);
        refreshAllUI();
      }
    };
    if (session.profile && session.profile.email) {
      cfg.hint = session.profile.email;
    }

    try {
      var client = g.initTokenClient(cfg);
      client.requestAccessToken({ prompt: session.profile ? "" : "select_account" });
    } catch (e) {
      session.lastError = tr("errApi", L);
      toast(session.lastError);
      refreshAllUI();
    }
  }

  function cleanAccountState(oldSt, sub) {
    return {
      days: {},
      scene: "",
      aff: "",
      counters: { breath: 0, viz: 0 },
      lang: (oldSt && oldSt.lang) || getLang(),
      theme: (oldSt && oldSt.theme) || "auto",
      trad: false,
      dosha: null,
      sleep: { wake: "07:00", lat: 15, audit: {}, chrono: null },
      schedule: global.AZSchedule ? global.AZSchedule.normalizeSchedule(null) : null,
      meta: { scheduleUpdatedAt: 0, prefsUpdatedAt: 0 },
      gcal: { calendarId: null, syncedAt: 0, syncedCount: 0, autoSync: true, updatedAt: 0, sub: sub },
      cloud: { driveFileId: null, syncedAt: 0, sub: sub },
      accountSub: sub
    };
  }

  async function handleTokenReceived(resp, intent, onSuccess) {
    var L = getLang();
    session.accessToken = resp.access_token;
    session.expiresAt = Date.now() + Math.max(300, (parseInt(resp.expires_in, 10) || 3500)) * 1000;
    // Înlocuim setul de scopuri (nu acumulăm scopuri revocate)
    session.scopes = parseScopeSet(resp.scope);
    persistSession();

    // 1. Citim profilul utilizatorului
    try {
      var info = await apiFetch("https://www.googleapis.com/oauth2/v3/userinfo");
      if (info && info.sub) {
        var prevSub = session.profile && session.profile.sub;
        session.profile = {
          sub: info.sub,
          name: info.name || info.given_name || info.email || "Google",
          givenName: info.given_name || (info.name ? info.name.split(" ")[0] : "Google"),
          email: info.email || "",
          picture: info.picture || ""
        };
        persistSession();

        // Izolare strictă pe sub la schimbarea contului Google (ZERO scurgere între conturi!)
        if (host && host.getState) {
          var st = host.getState();
          var switchedAccount = (st.accountSub && st.accountSub !== info.sub) || (prevSub && prevSub !== info.sub);
          if (switchedAccount) {
            session.pulledCloudThisSession = false;
            session.dirtyCloud = false;
            session.dirtyCal = false;
            st = cleanAccountState(st, info.sub);
            host.setState(st, true);
            if (host.onCloudMerged) host.onCloudMerged(st);
          } else {
            st.accountSub = info.sub;
            if (!st.gcal) st.gcal = { calendarId: null, syncedAt: 0, syncedCount: 0, autoSync: true, updatedAt: 0, sub: info.sub };
            if (!st.cloud) st.cloud = { driveFileId: null, syncedAt: 0, sub: info.sub };
            st.gcal.sub = info.sub;
            st.cloud.sub = info.sub;
            host.setState(st, true);
          }
        }

        if (!prevSub || prevSub !== info.sub) {
          toast(tr("toastLoggedIn", L, { name: session.profile.givenName }));
        }
      }
    } catch (e) {
      // Nu blocăm dacă userinfo eșuează temporar
    }

    refreshAllUI();

    // 2. Pull Google Drive appDataFolder ÎNAINTE de orice operațiune Calendar (previne calendare duplicate)
    if (hasLiveToken("https://www.googleapis.com/auth/drive.appdata") && !session.pulledCloudThisSession) {
      await pullCloudState(intent !== "cloud_sync");
    }

    if (typeof onSuccess === "function") {
      onSuccess();
    } else if (intent === "calendar") {
      if (!hasLiveToken(global.AZ_CONFIG.scopeCalendar)) {
        session.lastError = tr("errScopeDenied", L);
        toast(session.lastError);
        refreshAllUI();
        return;
      }
      await syncToGoogleCalendar(false);
    }
    refreshAllUI();
  }

  /* ---------- Wrapper HTTP cu retry exponential și discriminare 401/403 ---------- */
  async function apiFetch(url, options, retries) {
    var opts = options ? Object.assign({}, options) : {};
    var headers = Object.assign({}, opts.headers || {});
    if (session.accessToken) {
      headers.Authorization = "Bearer " + session.accessToken;
    }
    opts.headers = headers;
    var maxTry = typeof retries === "number" ? retries : 3;

    for (var attempt = 0; attempt <= maxTry; attempt++) {
      var res = await fetch(url, opts);
      if (res.status === 204) return null;
      var text = await res.text();
      var json = null;
      try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }

      if (res.ok) return json;

      if (res.status === 401) {
        session.accessToken = null;
        session.expiresAt = 0;
        clearTimeout(syncDebounceT);
        clearTimeout(cloudDebounceT);
        persistSession();
        var e401 = new Error("AUTH_EXPIRED");
        e401.status = 401;
        throw e401;
      }

      var reason = "";
      if (json && json.error && Array.isArray(json.error.errors) && json.error.errors[0]) {
        reason = json.error.errors[0].reason || "";
      }
      var retryable = res.status === 429 || res.status === 503 || res.status === 500 ||
        (res.status === 403 && /rateLimit|userRateLimit|quota/i.test(reason));

      if (retryable && attempt < maxTry) {
        await new Promise(function (r) { setTimeout(r, 450 * Math.pow(2, attempt)); });
        continue;
      }

      var err = new Error((json && json.error && json.error.message) || ("HTTP " + res.status));
      err.status = res.status;
      err.reason = reason;
      throw err;
    }
  }

  /* ---------- Google Drive appDataFolder (sincronizare cross-device privată) ---------- */
  function mergeOneDay(ld, cd) {
    if (!ld) return JSON.parse(JSON.stringify(cd));
    if (!cd) return JSON.parse(JSON.stringify(ld));
    var cloudNewer = (cd.updatedAt || 0) > (ld.updatedAt || 0);
    var res = JSON.parse(JSON.stringify(cloudNewer ? cd : ld));
    var older = cloudNewer ? ld : cd;
    // Păstrăm bifele din ambele dispozitive dacă nu sunt explicit false în cel mai nou
    res.done = Object.assign({}, older.done || {}, res.done || {});
    // Păstrăm câmpurile de jurnal ne-goale din celălalt dispozitiv dacă în cel nou lipsesc
    var rj = Object.assign({}, res.j || {});
    var oj = older.j || {};
    Object.keys(oj).forEach(function (k) {
      if (oj[k] && (!rj[k] || !String(rj[k]).trim())) rj[k] = oj[k];
    });
    res.j = rj;
    // Jurnal de somn: păstrăm dacă lipsește în varianta mai nouă
    if (!res.sl && older.sl) res.sl = JSON.parse(JSON.stringify(older.sl));
    // Reperul zilei
    if (typeof res.rep === "undefined" && typeof older.rep !== "undefined") res.rep = older.rep;
    res.updatedAt = Math.max(ld.updatedAt || 0, cd.updatedAt || 0);
    return res;
  }

  function mergeDomainStates(localSt, cloudSt) {
    if (!cloudSt || typeof cloudSt !== "object") return localSt;
    var out = JSON.parse(JSON.stringify(localSt));
    var lMeta = out.meta || {};
    var cMeta = cloudSt.meta || {};

    // 1. Zile & jurnal: merge granular per-zi (fără pierderi când ambele dispozitive au editat azi)
    out.days = out.days || {};
    var cDays = cloudSt.days || {};
    Object.keys(cDays).forEach(function (dk) {
      out.days[dk] = mergeOneDay(out.days[dk], cDays[dk]);
    });

    // 2. Contoare practici (breath / viz): maximul dintre dispozitive (nu se resetează niciodată la 0!)
    var lc = out.counters || { breath: 0, viz: 0 };
    var cc = cloudSt.counters || { breath: 0, viz: 0 };
    out.counters = {
      breath: Math.max(Number(lc.breath) || 0, Number(cc.breath) || 0),
      viz: Math.max(Number(lc.viz) || 0, Number(cc.viz) || 0)
    };

    // 3. Program personalizat: câștigă scheduleUpdatedAt mai nou
    if (cloudSt.schedule && (cMeta.scheduleUpdatedAt || 0) > (lMeta.scheduleUpdatedAt || 0)) {
      out.schedule = global.AZSchedule.normalizeSchedule(cloudSt.schedule);
      lMeta.scheduleUpdatedAt = cMeta.scheduleUpdatedAt;
    }

    // 4. Calendar ID: respectă deconectarea explicită (gcal.updatedAt), altfel preia ID-ul din cloud
    var lGcalUpd = (out.gcal && out.gcal.updatedAt) || 0;
    var cGcalUpd = (cloudSt.gcal && cloudSt.gcal.updatedAt) || 0;
    if (cloudSt.gcal && cGcalUpd > lGcalUpd) {
      out.gcal = Object.assign({ autoSync: true }, out.gcal || {}, {
        calendarId: cloudSt.gcal.calendarId || null,
        syncedAt: cloudSt.gcal.syncedAt || 0,
        syncedCount: cloudSt.gcal.syncedCount || 0,
        updatedAt: cGcalUpd,
        sub: out.accountSub
      });
    } else if (cloudSt.gcal && cloudSt.gcal.calendarId && (!out.gcal || (!out.gcal.calendarId && !lGcalUpd))) {
      out.gcal = Object.assign({ autoSync: true }, out.gcal || {}, {
        calendarId: cloudSt.gcal.calendarId,
        syncedAt: cloudSt.gcal.syncedAt || 0,
        syncedCount: cloudSt.gcal.syncedCount || 0,
        updatedAt: cGcalUpd || Date.now(),
        sub: out.accountSub
      });
    }

    // 5. Scenă, declarații, somn, preferințe: nu suprascriem conținut ne-gol din cloud cu câmpuri goale locale!
    var cloudPrefsNewer = (cMeta.prefsUpdatedAt || 0) > (lMeta.prefsUpdatedAt || 0);
    if (typeof cloudSt.scene === "string" && (cloudPrefsNewer || (!out.scene && cloudSt.scene))) {
      out.scene = cloudSt.scene;
    }
    if (typeof cloudSt.aff === "string" && (cloudPrefsNewer || (!out.aff && cloudSt.aff))) {
      out.aff = cloudSt.aff;
    }
    if (cloudSt.dosha && (cloudPrefsNewer || !out.dosha)) {
      out.dosha = JSON.parse(JSON.stringify(cloudSt.dosha));
    }
    if (typeof cloudSt.trad === "boolean" && cloudPrefsNewer) {
      out.trad = cloudSt.trad;
    }
    if (cloudSt.sleep && typeof cloudSt.sleep === "object") {
      out.sleep = out.sleep && typeof out.sleep === "object" ? out.sleep : { wake: "07:00", lat: 15, audit: {}, chrono: null };
      if (cloudPrefsNewer) {
        if (cloudSt.sleep.wake) out.sleep.wake = cloudSt.sleep.wake;
        if (typeof cloudSt.sleep.lat === "number") out.sleep.lat = cloudSt.sleep.lat;
      }
      if (cloudSt.sleep.chrono && (cloudPrefsNewer || !out.sleep.chrono)) {
        out.sleep.chrono = cloudSt.sleep.chrono;
      }
      var lAudit = out.sleep.audit || {};
      var cAudit = cloudSt.sleep.audit || {};
      out.sleep.audit = cloudPrefsNewer ? Object.assign({}, lAudit, cAudit) : Object.assign({}, cAudit, lAudit);
    }
    if (cloudPrefsNewer) lMeta.prefsUpdatedAt = cMeta.prefsUpdatedAt;

    out.meta = lMeta;
    return out;
  }

  async function pullCloudState(silent) {
    if (!host || !hasLiveToken("https://www.googleapis.com/auth/drive.appdata")) return false;
    var fileName = global.AZ_CONFIG.appDataFile;
    try {
      var q = encodeURIComponent("name='" + fileName + "' and trashed=false");
      var list = await apiFetch(
        "https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=" + q + "&fields=files(id,modifiedTime)&orderBy=modifiedTime%20desc"
      );
      var files = (list && list.files) || [];
      var st = host.getState();
      if (!st.cloud) st.cloud = {};

      if (files.length) {
        var fileId = files[0].id;
        var cloudData = await apiFetch("https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(fileId) + "?alt=media");
        // Re-citim starea curentă după await ca să nu pierdem editări din timpul descărcării
        st = host.getState();
        if (!st.cloud) st.cloud = {};
        st.cloud.driveFileId = fileId;
        if (cloudData && typeof cloudData === "object") {
          var merged = mergeDomainStates(st, cloudData);
          merged.cloud = Object.assign(merged.cloud || {}, {
            driveFileId: fileId,
            syncedAt: Date.now(),
            sub: session.profile ? session.profile.sub : merged.accountSub
          });
          host.setState(merged, true);
          if (host.onCloudMerged) host.onCloudMerged(merged);
        }
        session.pulledCloudThisSession = true;
        await pushCloudState(true, true);
      } else {
        session.pulledCloudThisSession = true;
        await pushCloudState(true, true);
      }
      session.dirtyCloud = false;
      if (!silent) toast(tr("toastCloudDone", getLang()));
      refreshAllUI();
      return true;
    } catch (e) {
      if (e && e.status === 401) {
        session.lastError = tr("expiredBadge", getLang());
      }
      refreshAllUI();
      return false;
    }
  }

  async function pushCloudState(silent, skipPrePull) {
    if (!host || !hasLiveToken("https://www.googleapis.com/auth/drive.appdata") || !navigator.onLine) {
      session.dirtyCloud = true;
      return false;
    }
    // Nu suprascriem niciodată Drive-ul fără să fi tras mai întâi starea curentă din cloud în această sesiune
    if (!skipPrePull && !session.pulledCloudThisSession) {
      var pulled = await pullCloudState(silent);
      return pulled;
    }
    var st = host.getState();
    var fileName = global.AZ_CONFIG.appDataFile;
    var payload = JSON.stringify(st);
    try {
      var fileId = st.cloud && st.cloud.driveFileId;
      if (!fileId) {
        var q = encodeURIComponent("name='" + fileName + "' and trashed=false");
        var list = await apiFetch("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=" + q + "&fields=files(id)");
        if (list && list.files && list.files.length) fileId = list.files[0].id;
      }
      if (fileId) {
        try {
          await apiFetch("https://www.googleapis.com/upload/drive/v3/files/" + encodeURIComponent(fileId) + "?uploadType=media", {
            method: "PATCH",
            headers: { "Content-Type": "application/json; charset=UTF-8" },
            body: payload
          });
        } catch (patchErr) {
          if (patchErr && (patchErr.status === 404 || patchErr.status === 410)) {
            fileId = null;
          } else {
            throw patchErr;
          }
        }
      }
      if (!fileId) {
        var boundary = "az_boundary_" + Date.now();
        var meta = JSON.stringify({ name: fileName, parents: ["appDataFolder"] });
        var multipart =
          "--" + boundary + "\r\n" +
          "Content-Type: application/json; charset=UTF-8\r\n\r\n" + meta + "\r\n" +
          "--" + boundary + "\r\n" +
          "Content-Type: application/json; charset=UTF-8\r\n\r\n" + payload + "\r\n" +
          "--" + boundary + "--";
        var created = await apiFetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {
          method: "POST",
          headers: { "Content-Type": "multipart/related; boundary=" + boundary },
          body: multipart
        });
        fileId = created && created.id;
      }
      // Recitim starea curentă după await ca să nu suprascriem câmpuri actualizate între timp (ex. gcal.syncedAt)
      var latest = host.getState();
      if (!latest.cloud) latest.cloud = {};
      latest.cloud.driveFileId = fileId || latest.cloud.driveFileId;
      latest.cloud.syncedAt = Date.now();
      latest.cloud.sub = session.profile ? session.profile.sub : latest.accountSub;
      host.setState(latest, true);
      session.dirtyCloud = false;
      if (!silent) toast(tr("toastCloudDone", getLang()));
      refreshAllUI();
      return true;
    } catch (e) {
      session.dirtyCloud = true;
      refreshAllUI();
      return false;
    }
  }

  /* ---------- Google Calendar API (calendar.app.created — zero dubluri) ---------- */
  async function ensureSecondaryCalendar() {
    var st = host.getState();
    var L = getLang();
    var tz = global.AZSchedule.userTimeZone();
    if (!st.gcal) st.gcal = { calendarId: null, syncedAt: 0, syncedCount: 0, autoSync: true };

    if (st.gcal.calendarId) {
      try {
        await apiFetch("https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(st.gcal.calendarId));
        return st.gcal.calendarId;
      } catch (e) {
        if (e && (e.status === 404 || e.status === 410)) {
          st.gcal.calendarId = null;
        } else {
          throw e;
        }
      }
    }

    var created = await apiFetch("https://www.googleapis.com/calendar/v3/calendars", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({
        summary: global.AZ_CONFIG.calendarName,
        description: L === "en" ? global.AZ_CONFIG.calendarDescEn : global.AZ_CONFIG.calendarDescRo,
        timeZone: tz
      })
    });
    st = host.getState();
    if (!st.gcal) st.gcal = { autoSync: true };
    st.gcal.calendarId = created.id;
    st.gcal.updatedAt = Date.now();
    st.gcal.sub = session.profile ? session.profile.sub : st.accountSub;
    host.setState(st, true);
    // Salvăm imediat calendarId în Drive appDataFolder ca al doilea dispozitiv să îl refolosească
    if (hasLiveToken("https://www.googleapis.com/auth/drive.appdata")) {
      await pushCloudState(true);
    }
    return created.id;
  }

  async function listAppEvents(calId) {
    var items = [];
    var pageToken = "";
    do {
      var url =
        "https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(calId) +
        "/events?privateExtendedProperty=" + encodeURIComponent("azApp=arhitecturazilei") +
        "&maxResults=250&showDeleted=false" + (pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : "");
      var data = await apiFetch(url);
      if (data && Array.isArray(data.items)) items = items.concat(data.items);
      pageToken = (data && data.nextPageToken) || "";
    } while (pageToken);
    return items;
  }

  function buildDesiredCalendarEvents(schedule, lang) {
    var S = global.AZSchedule;
    var sc = S.normalizeSchedule(schedule);
    var tz = S.userTimeZone();
    var today = new Date();
    var li = lang === "en" ? 1 : 0;
    var desired = [];

    sc.items.forEach(function (it) {
      if (!it.enabled) return;
      var startDate = S.nextMatchingDate(today, it.days);
      var rrule = it.days.length === 7 ? "RRULE:FREQ=DAILY" : ("RRULE:FREQ=WEEKLY;BYDAY=" + it.days.join(","));
      var startIso = S.rfc3339Local(startDate, it.startMin);
      var endIso = S.rfc3339Local(startDate, it.endMin);
      if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
        var dur = Math.max(5, it.endMin - it.startMin);
        endIso = S.rfc3339Local(startDate, Math.min(1439, it.startMin + 60 + dur));
      }
      var bodyCore = {
        summary: S.itemTitle(it, lang),
        description: S.itemDesc(it, lang),
        start: { dateTime: startIso, timeZone: tz },
        end: { dateTime: endIso, timeZone: tz },
        recurrence: [rrule],
        transparency: "transparent",
        reminders: {
          useDefault: false,
          overrides: it.alarms.map(function (m) { return { method: "popup", minutes: m }; })
        }
      };
      var hashKey = {
        summary: bodyCore.summary,
        description: bodyCore.description,
        startMin: it.startMin,
        endMin: it.endMin,
        tz: tz,
        recurrence: bodyCore.recurrence,
        alarms: it.alarms
      };
      var azId = "act:" + it.id;
      bodyCore.extendedProperties = {
        private: { azApp: "arhitecturazilei", azId: azId, azHash: simpleHash(hashKey) }
      };
      desired.push({ azId: azId, hash: bodyCore.extendedProperties.private.azHash, body: bodyCore });
    });

    if (sc.includeRepere) {
      var baseIdx = S.doy(today) % S.REPERE.length;
      S.REPERE.forEach(function (r, idx) {
        var offset = (idx - baseIdx + S.REPERE.length) % S.REPERE.length;
        var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, 12, 0, 0);
        var n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12, 0, 0);
        var pref = li === 1 ? "Today's foundation · " : "Reperul zilei · ";
        var foot = li === 1 ? "\n\nFull foundation: arhitecturazilei.ro/en/" : "\n\nReperul întreg: arhitecturazilei.ro";
        var bodyCore = {
          summary: pref + r[0],
          description: r[0] + " — " + r[1][li] + "\n\n" + r[2][li] + foot,
          start: { date: S.ymdIso(d) },
          end: { date: S.ymdIso(n) },
          recurrence: ["RRULE:FREQ=DAILY;INTERVAL=10"],
          transparency: "transparent",
          reminders: { useDefault: false, overrides: [] }
        };
        var hashKey = { summary: bodyCore.summary, description: bodyCore.description, lang: lang, idx: idx };
        var azId = "reper:" + idx;
        bodyCore.extendedProperties = {
          private: { azApp: "arhitecturazilei", azId: azId, azHash: simpleHash(hashKey) }
        };
        desired.push({ azId: azId, hash: bodyCore.extendedProperties.private.azHash, body: bodyCore });
      });
    }
    return desired;
  }

  async function runPool(tasks, limit, onStep) {
    var idx = 0;
    var done = 0;
    var aborted = false;
    async function worker() {
      while (!aborted && idx < tasks.length) {
        var cur = idx++;
        try {
          await tasks[cur]();
        } catch (err) {
          aborted = true;
          throw err;
        }
        if (aborted) return;
        done++;
        if (onStep) onStep(done, tasks.length);
      }
    }
    var workers = [];
    var n = Math.min(limit, tasks.length);
    for (var i = 0; i < n; i++) workers.push(worker());
    await Promise.all(workers);
  }

  async function syncToGoogleCalendar(silent) {
    var L = getLang();
    if (session.syncing) {
      session.resyncQueued = true;
      return;
    }
    if (!host) return;
    var st = host.getState();
    var sc = global.AZSchedule.normalizeSchedule(st.schedule);
    var activeItems = sc.items.filter(function (x) { return x.enabled; });

    if (!activeItems.length && !sc.includeRepere && !session.zeroWarnArmed) {
      session.zeroWarnArmed = true;
      toast(tr("errZeroItems", L));
      setTimeout(function () { session.zeroWarnArmed = false; }, 6000);
      return;
    }
    session.zeroWarnArmed = false;

    if (!hasLiveToken(global.AZ_CONFIG.scopeCalendar)) {
      if (silent) {
        session.dirtyCal = true;
        refreshAllUI();
        return;
      }
      var scopes = global.AZ_CONFIG.scopesSignIn + " " + global.AZ_CONFIG.scopeCalendar;
      requestOAuthToken(scopes, "calendar");
      return;
    }

    session.syncing = true;
    session.resyncQueued = false;
    session.lastError = "";
    session.progressCur = 0;
    session.progressTot = 1;
    refreshAllUI();

    try {
      // Asigurăm Drive pull înaintea creării calendarului
      if (hasLiveToken("https://www.googleapis.com/auth/drive.appdata") && !session.pulledCloudThisSession) {
        await pullCloudState(true);
        st = host.getState();
        sc = global.AZSchedule.normalizeSchedule(st.schedule);
        activeItems = sc.items.filter(function (x) { return x.enabled; });
      }

      var calId = await ensureSecondaryCalendar();
      var existing = await listAppEvents(calId);
      var byAzId = {};
      var extraToDelete = [];
      existing.forEach(function (ev) {
        var pid = ev.extendedProperties && ev.extendedProperties.private && ev.extendedProperties.private.azId;
        if (pid) {
          if (byAzId[pid]) extraToDelete.push(ev.id);
          else byAzId[pid] = ev;
        }
      });

      var desired = buildDesiredCalendarEvents(sc, L);
      var wantedIds = {};
      var ops = [];
      var baseUrl = "https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(calId) + "/events";

      desired.forEach(function (d) {
        wantedIds[d.azId] = true;
        var prev = byAzId[d.azId];
        var prevHash = prev && prev.extendedProperties && prev.extendedProperties.private && prev.extendedProperties.private.azHash;
        if (prev && prevHash === d.hash) return; // Identic -> 0 apeluri API!
        if (prev) {
          ops.push(function () {
            return apiFetch(baseUrl + "/" + encodeURIComponent(prev.id), {
              method: "PATCH",
              headers: { "Content-Type": "application/json; charset=UTF-8" },
              body: JSON.stringify(d.body)
            });
          });
        } else {
          ops.push(function () {
            return apiFetch(baseUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json; charset=UTF-8" },
              body: JSON.stringify(d.body)
            });
          });
        }
      });

      Object.keys(byAzId).forEach(function (pid) {
        if (!wantedIds[pid]) extraToDelete.push(byAzId[pid].id);
      });
      extraToDelete.forEach(function (evId) {
        ops.push(function () {
          return apiFetch(baseUrl + "/" + encodeURIComponent(evId), { method: "DELETE" }).catch(function (err) {
            if (err && (err.status === 404 || err.status === 410)) return null;
            throw err;
          });
        });
      });

      session.progressTot = Math.max(1, ops.length);
      if (ops.length) {
        await runPool(ops, 3, function (done, tot) {
          session.progressCur = done;
          session.progressTot = tot;
          refreshAllUI();
        });
      }

      st = host.getState();
      if (!st.gcal) st.gcal = { autoSync: true };
      st.gcal.calendarId = calId;
      st.gcal.syncedAt = Date.now();
      st.gcal.updatedAt = Date.now();
      st.gcal.syncedCount = activeItems.length;
      st.gcal.sub = session.profile ? session.profile.sub : st.accountSub;
      host.setState(st, true);
      if (!session.resyncQueued) session.dirtyCal = false;
      if (!silent) toast(tr("toastCalSynced", L, { n: activeItems.length }));
    } catch (e) {
      if (e && e.status === 401) {
        session.lastError = tr("expiredBadge", L);
      } else if (e && e.status === 403 && /insufficient|forbidden/i.test(e.reason || e.message || "")) {
        delete session.scopes[global.AZ_CONFIG.scopeCalendar];
        persistSession();
        session.lastError = tr("errScopeDenied", L);
      } else {
        session.lastError = tr("errApi", L);
      }
      session.dirtyCal = true;
      if (!silent) toast(session.lastError);
    } finally {
      session.syncing = false;
      var rerun = !!session.resyncQueued;
      session.resyncQueued = false;
      refreshAllUI();
      if (rerun && hasLiveToken(global.AZ_CONFIG.scopeCalendar)) {
        setTimeout(function () { syncToGoogleCalendar(true); }, 250);
      }
    }
  }

  async function disconnectCalendar(deleteRemote) {
    var L = getLang();
    var st = host.getState();
    var calId = st.gcal && st.gcal.calendarId;
    if (deleteRemote && calId && !hasLiveToken(global.AZ_CONFIG.scopeCalendar)) {
      var scopes = global.AZ_CONFIG.scopesSignIn + " " + global.AZ_CONFIG.scopeCalendar;
      requestOAuthToken(scopes, "delete_cal", function () { disconnectCalendar(true); });
      return;
    }
    if (deleteRemote && calId && hasLiveToken(global.AZ_CONFIG.scopeCalendar)) {
      try {
        await apiFetch("https://www.googleapis.com/calendar/v3/calendars/" + encodeURIComponent(calId), { method: "DELETE" });
        toast(tr("toastCalDeleted", L));
      } catch (e) {
        if (e && (e.status === 404 || e.status === 410)) toast(tr("toastCalDeleted", L));
        else toast(tr("toastCalUnlinked", L));
      }
    } else {
      toast(tr("toastCalUnlinked", L));
    }
    st = host.getState();
    st.gcal = { calendarId: null, syncedAt: 0, syncedCount: 0, autoSync: true, updatedAt: Date.now(), sub: st.accountSub };
    session.showDisconnectChoice = false;
    session.dirtyCal = false;
    host.setState(st, true);
    if (hasLiveToken("https://www.googleapis.com/auth/drive.appdata")) await pushCloudState(true);
    refreshAllUI();
  }

  function signIn() {
    requestOAuthToken(global.AZ_CONFIG.scopesSignIn, "login");
  }

  function signOut(silent) {
    clearTimeout(syncDebounceT);
    clearTimeout(cloudDebounceT);
    var tok = session.accessToken;
    session.accessToken = null;
    session.expiresAt = 0;
    session.scopes = {};
    session.profile = null;
    session.pulledCloudThisSession = false;
    session.resyncQueued = false;
    session.lastError = "";
    session.showDisconnectChoice = false;
    persistSession();
    try {
      if (tok && global.google && global.google.accounts && global.google.accounts.oauth2) {
        global.google.accounts.oauth2.revoke(tok, function () {});
      }
    } catch (e) {}
    closeModal();
    if (!silent) toast(tr("toastLoggedOut", getLang()));
    refreshAllUI();
  }

  /* ---------- Debounced Auto-Sync la editări ---------- */
  function notifyStateChanged(kind) {
    if (!host) return;
    var st = host.getState();
    if (session.profile) {
      session.dirtyCloud = true;
      if (hasLiveToken("https://www.googleapis.com/auth/drive.appdata")) {
        clearTimeout(cloudDebounceT);
        cloudDebounceT = setTimeout(function () { pushCloudState(true); }, 2500);
      }
    }
    if (kind === "schedule" && session.profile && st.gcal && st.gcal.calendarId) {
      session.dirtyCal = true;
      if (st.gcal.autoSync !== false && hasLiveToken(global.AZ_CONFIG.scopeCalendar)) {
        clearTimeout(syncDebounceT);
        syncDebounceT = setTimeout(function () { syncToGoogleCalendar(true); }, 2500);
      }
      refreshAllUI();
    }
  }

  /* =========================================================
     INTERFAȚĂ UI: Bara de sus, Modal cont, Bandă Google Calendar
     ========================================================= */
  function renderTopButton(slot) {
    if (!slot) return;
    var L = getLang();
    slot.innerHTML = "";
    if (session.profile) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "az-top-user";
      btn.id = "azTopAuthBtn";
      btn.setAttribute("aria-label", tr("accountTitle", L) + ": " + session.profile.name);
      if (session.profile.picture) {
        var img = document.createElement("img");
        img.src = session.profile.picture;
        img.alt = "";
        img.referrerPolicy = "no-referrer";
        btn.appendChild(img);
      } else {
        var fb = document.createElement("span");
        fb.className = "az-avatar-fb";
        fb.textContent = (session.profile.givenName || "G").slice(0, 1).toUpperCase();
        btn.appendChild(fb);
      }
      var un = document.createElement("span");
      un.className = "az-uname";
      un.textContent = session.profile.givenName;
      btn.appendChild(un);

      var dot = document.createElement("span");
      dot.className = "az-status-dot" + (session.dirtyCal || !hasLiveToken() ? " warn" : "");
      btn.appendChild(dot);

      btn.onclick = openModal;
      slot.appendChild(btn);
    } else {
      var gbtn = document.createElement("button");
      gbtn.type = "button";
      gbtn.className = "az-top-gbtn";
      gbtn.id = "azTopAuthBtn";
      gbtn.setAttribute("aria-label", tr("continueGoogle", L));
      gbtn.innerHTML = GOOGLE_SVG + "<span>" + tr("topGoogle", L) + "</span>";
      gbtn.onclick = openModal;
      slot.appendChild(gbtn);
    }
  }

  function renderSyncBar(container, args) {
    if (!container) return;
    lastSyncBarArgs = { container: container, args: args };
    var L = (args && args.lang) || getLang();
    var st = host ? host.getState() : {};
    var gcal = st.gcal || {};
    var linked = !!(session.profile && gcal.calendarId);
    var activeCount = args && typeof args.activeCount === "number" ? args.activeCount : 0;

    container.innerHTML = "";
    var card = document.createElement("div");
    card.className = "az-sync-card";

    var head = document.createElement("div");
    head.className = "az-sync-head";
    var hLeft = document.createElement("div");
    hLeft.innerHTML =
      '<p class="eyebrow">' + tr("syncEyebrow", L) + "</p>" +
      '<h3 class="az-sync-title">' + tr(linked ? "syncTitleOn" : "syncTitleOff", L) + "</h3>" +
      '<p class="az-sync-sub">' + tr(linked ? "syncSubOn" : "syncSubOff", L) + "</p>";
    head.appendChild(hLeft);
    card.appendChild(head);

    var acts = document.createElement("div");
    acts.className = "az-sync-actions";

    if (!linked) {
      var btnCal = document.createElement("button");
      btnCal.type = "button";
      btnCal.className = "az-gbtn";
      btnCal.id = "azConnectCalBtn";
      btnCal.disabled = session.syncing;
      btnCal.innerHTML = GOOGLE_SVG + "<span>" + (session.syncing ? tr("btnSyncing", L, { c: session.progressCur, t: session.progressTot }) : tr("btnConnectCal", L)) + "</span>";
      btnCal.onclick = function () { syncToGoogleCalendar(false); };
      acts.appendChild(btnCal);
    } else {
      var btnSync = document.createElement("button");
      btnSync.type = "button";
      btnSync.className = "btn primary";
      btnSync.id = "azSyncNowBtn";
      btnSync.disabled = session.syncing;
      btnSync.textContent = session.syncing
        ? tr("btnSyncing", L, { c: session.progressCur, t: session.progressTot })
        : tr("btnSyncNow", L);
      btnSync.onclick = function () { syncToGoogleCalendar(false); };
      acts.appendChild(btnSync);

      var openCal = document.createElement("a");
      openCal.className = "btn";
      openCal.href = "https://calendar.google.com/calendar/r/day";
      openCal.target = "_blank";
      openCal.rel = "noopener";
      openCal.style.textDecoration = "none";
      openCal.textContent = tr("btnOpenCal", L);
      acts.appendChild(openCal);

      var autoLab = document.createElement("label");
      autoLab.className = "az-toggle-inline";
      var autoInp = document.createElement("input");
      autoInp.type = "checkbox";
      autoInp.checked = gcal.autoSync !== false;
      autoInp.onchange = function () {
        var cur = host.getState();
        if (!cur.gcal) cur.gcal = {};
        cur.gcal.autoSync = autoInp.checked;
        host.setState(cur, true);
      };
      autoLab.appendChild(autoInp);
      autoLab.appendChild(document.createTextNode(tr("autoSyncLab", L)));
      acts.appendChild(autoLab);

      var btnDisc = document.createElement("button");
      btnDisc.type = "button";
      btnDisc.className = "btn ghost";
      btnDisc.textContent = tr("btnDisconnectCal", L);
      btnDisc.onclick = function () {
        session.showDisconnectChoice = !session.showDisconnectChoice;
        refreshAllUI();
      };
      acts.appendChild(btnDisc);
    }

    if (args && args.downloadICS) {
      var bIcs = document.createElement("button");
      bIcs.type = "button";
      bIcs.className = "btn ghost";
      bIcs.id = "azDownloadIcsBtn";
      bIcs.textContent = L === "en" ? "Download .ics" : "Descarcă .ics";
      bIcs.onclick = args.downloadICS;
      acts.appendChild(bIcs);
    }
    if (args && args.copyICS) {
      var bCopy = document.createElement("button");
      bCopy.type = "button";
      bCopy.className = "btn ghost";
      bCopy.textContent = L === "en" ? "Copy .ics" : "Copiază .ics";
      bCopy.onclick = args.copyICS;
      acts.appendChild(bCopy);
    }

    card.appendChild(acts);

    if (session.syncing) {
      var prog = document.createElement("div");
      prog.className = "az-sync-progress";
      var fill = document.createElement("i");
      fill.style.width = Math.max(8, Math.round((session.progressCur / Math.max(1, session.progressTot)) * 100)) + "%";
      prog.appendChild(fill);
      card.appendChild(prog);
    }

    if (linked && session.showDisconnectChoice) {
      var dc = document.createElement("div");
      dc.className = "az-mnotice warn";
      dc.innerHTML = "<strong>" + tr("btnDeleteCalConfirm", L) + "</strong>";
      var dr = document.createElement("div");
      dr.className = "az-sync-actions";
      var bKeep = document.createElement("button");
      bKeep.type = "button";
      bKeep.className = "btn";
      bKeep.textContent = tr("btnKeepCal", L);
      bKeep.onclick = function () { disconnectCalendar(false); };
      var bRem = document.createElement("button");
      bRem.type = "button";
      bRem.className = "btn ghost";
      bRem.textContent = tr("btnRemoveCal", L);
      bRem.onclick = function () { disconnectCalendar(true); };
      dr.appendChild(bKeep);
      dr.appendChild(bRem);
      dc.appendChild(dr);
      card.appendChild(dc);
    }

    if (linked) {
      var meta = document.createElement("div");
      meta.className = "az-sync-meta";
      var dot = document.createElement("span");
      dot.className = "az-status-dot" + (session.dirtyCal ? " warn" : "");
      meta.appendChild(dot);
      var stTxt = document.createElement("span");
      if (session.dirtyCal && !hasLiveToken(global.AZ_CONFIG.scopeCalendar)) {
        stTxt.textContent = tr("expiredBadge", L);
      } else if (session.dirtyCal) {
        stTxt.textContent = tr("dirtyBadge", L);
      } else {
        stTxt.textContent = tr("lastSync", L, {
          t: fmtTimeShort(gcal.syncedAt) || "—",
          n: gcal.syncedCount != null ? gcal.syncedCount : activeCount
        });
      }
      meta.appendChild(stTxt);
      card.appendChild(meta);

      var tip = document.createElement("div");
      tip.className = "az-mnotice";
      tip.textContent = tr("phoneTip", L);
      card.appendChild(tip);
    }

    if (session.lastError) {
      var errBox = document.createElement("div");
      errBox.className = "az-mnotice warn";
      errBox.textContent = session.lastError;
      card.appendChild(errBox);
    }

    container.appendChild(card);
  }

  /* ---------- Modal Cont Google ---------- */
  function ensureModal() {
    var bg = document.getElementById("az-auth-modal");
    if (!bg) {
      bg = document.createElement("div");
      bg.id = "az-auth-modal";
      bg.className = "az-modal-bg";
      bg.hidden = true;
      bg.addEventListener("click", function (e) {
        if (e.target === bg) closeModal();
      });
      document.body.appendChild(bg);
    }
    return bg;
  }

  function renderModal() {
    var bg = ensureModal();
    if (bg.hidden) return;
    var L = getLang();
    var st = host ? host.getState() : {};
    var gcal = st.gcal || {};
    var cloud = st.cloud || {};

    bg.innerHTML = "";
    var dlg = document.createElement("div");
    dlg.className = "az-modal";
    dlg.setAttribute("role", "dialog");
    dlg.setAttribute("aria-modal", "true");
    dlg.setAttribute("aria-label", tr("accountTitle", L));

    var x = document.createElement("button");
    x.type = "button";
    x.className = "az-modal-close";
    x.setAttribute("aria-label", L === "en" ? "Close" : "Închide");
    x.textContent = "×";
    x.onclick = closeModal;
    dlg.appendChild(x);

    var h3 = document.createElement("h3");
    h3.textContent = tr("accountTitle", L);
    dlg.appendChild(h3);

    if (!session.profile) {
      var lead = document.createElement("p");
      lead.className = "az-mlead";
      lead.textContent = tr("signInLead", L);
      dlg.appendChild(lead);

      if (isInAppBrowser()) {
        var w = document.createElement("div");
        w.className = "az-mnotice warn";
        w.textContent = tr("inAppWarn", L);
        dlg.appendChild(w);
      } else {
        var bSign = document.createElement("button");
        bSign.type = "button";
        bSign.className = "az-gbtn full";
        bSign.id = "azModalGoogleBtn";
        bSign.innerHTML = GOOGLE_SVG + "<span>" + tr("continueGoogle", L) + "</span>";
        bSign.onclick = signIn;
        dlg.appendChild(bSign);
      }

      if (!getClientId()) {
        var nc = document.createElement("div");
        nc.className = "az-mnotice";
        nc.textContent = tr("noClientIdWarn", L);
        dlg.appendChild(nc);
      }
    } else {
      var card = document.createElement("div");
      card.className = "az-mcard";
      var prof = document.createElement("div");
      prof.className = "az-mprofile";
      if (session.profile.picture) {
        var im = document.createElement("img");
        im.src = session.profile.picture;
        im.alt = "";
        im.referrerPolicy = "no-referrer";
        prof.appendChild(im);
      } else {
        var av = document.createElement("span");
        av.className = "az-avatar-fb";
        av.textContent = (session.profile.givenName || "G").slice(0, 1).toUpperCase();
        prof.appendChild(av);
      }
      var pt = document.createElement("div");
      pt.innerHTML = '<div class="az-mp-name"></div><div class="az-mp-mail"></div>';
      pt.querySelector(".az-mp-name").textContent = session.profile.name;
      pt.querySelector(".az-mp-mail").textContent = session.profile.email;
      prof.appendChild(pt);
      card.appendChild(prof);
      dlg.appendChild(card);

      // Cloud sync box
      var cBox = document.createElement("div");
      cBox.className = "az-mcard";
      var cRow = document.createElement("div");
      cRow.className = "az-mrow";
      cRow.style.marginTop = "0";
      var cLive = hasLiveToken("https://www.googleapis.com/auth/drive.appdata");
      var cBadge = document.createElement("span");
      cBadge.className = "az-mbadge";
      cBadge.innerHTML = '<i class="az-status-dot' + (session.dirtyCloud || !cLive ? " warn" : "") + '"></i><span>' +
        (!cLive ? tr("cloudExpired", L) : (cloud.syncedAt ? tr("cloudSynced", L, { t: fmtTimeShort(cloud.syncedAt) }) : tr("cloudNotSynced", L))) + "</span>";
      var bCloud = document.createElement("button");
      bCloud.type = "button";
      bCloud.className = "btn";
      bCloud.textContent = tr("syncCloudNow", L);
      bCloud.onclick = function () {
        if (!hasLiveToken("https://www.googleapis.com/auth/drive.appdata")) {
          // handleTokenReceived trage deja automat din Drive dacă !pulledCloudThisSession
          requestOAuthToken(global.AZ_CONFIG.scopesSignIn, "cloud_sync", function () {
            if (session.pulledCloudThisSession) pullCloudState(false);
          });
        } else {
          pullCloudState(false);
        }
      };
      cRow.appendChild(cBadge);
      cRow.appendChild(bCloud);
      cBox.appendChild(cRow);
      dlg.appendChild(cBox);

      // Calendar box
      var calBox = document.createElement("div");
      calBox.className = "az-mcard";
      var calRow = document.createElement("div");
      calRow.className = "az-mrow";
      calRow.style.marginTop = "0";
      var calBadge = document.createElement("span");
      calBadge.className = "az-mbadge";
      calBadge.innerHTML = '<i class="az-status-dot' + (gcal.calendarId ? "" : " off") + '"></i><span>' +
        (gcal.calendarId ? tr("syncTitleOn", L) : tr("syncTitleOff", L)) + "</span>";
      var bCal = document.createElement("button");
      bCal.type = "button";
      bCal.className = "btn primary";
      bCal.textContent = gcal.calendarId ? tr("btnSyncNow", L) : tr("btnConnectCal", L);
      bCal.onclick = function () { syncToGoogleCalendar(false); };
      calRow.appendChild(calBadge);
      calRow.appendChild(bCal);
      calBox.appendChild(calRow);
      dlg.appendChild(calBox);

      var bOut = document.createElement("button");
      bOut.type = "button";
      bOut.className = "btn ghost";
      bOut.style.marginTop = "8px";
      bOut.textContent = tr("signOut", L);
      bOut.onclick = signOut;
      dlg.appendChild(bOut);
    }

    if (session.lastError) {
      var er = document.createElement("div");
      er.className = "az-mnotice warn";
      er.textContent = session.lastError;
      dlg.appendChild(er);
    }

    var langQs = L === "en" ? "?lang=en" : "";
    var foot = document.createElement("div");
    foot.className = "az-mfoot";
    foot.innerHTML =
      '<a href="' + global.AZ_CONFIG.privacyUrl + langQs + '">' + tr("privacyLink", L) + "</a>" +
      '<a href="' + global.AZ_CONFIG.termsUrl + langQs + '">' + tr("termsLink", L) + "</a>";
    dlg.appendChild(foot);

    bg.appendChild(dlg);
  }

  function openModal() {
    var bg = ensureModal();
    bg.hidden = false;
    renderModal();
  }
  function closeModal() {
    var bg = document.getElementById("az-auth-modal");
    if (bg) bg.hidden = true;
  }

  function refreshAllUI() {
    var topSlot = document.getElementById("azTopAuth");
    if (topSlot) renderTopButton(topSlot);
    var sideSlot = document.getElementById("azSideAuth");
    if (sideSlot) renderTopButton(sideSlot);
    if (lastSyncBarArgs && lastSyncBarArgs.container && document.body.contains(lastSyncBarArgs.container)) {
      renderSyncBar(lastSyncBarArgs.container, lastSyncBarArgs.args);
    }
    renderModal();
    if (host && host.onAuthChange) host.onAuthChange(session.profile);
  }

  function init(hostApi) {
    host = hostApi;
    loadPersistedSession();

    // Verificăm dacă revenim dintr-un redirect OAuth (popup blocat)
    var redir = consumeRedirectHash();
    if (redir && redir.access_token) {
      handleTokenReceived(redir, redir.intent);
    } else if (redir && redir.error === "state_mismatch") {
      session.lastError = tr("errRedirectState", getLang());
    } else if (redir && redir.error) {
      session.lastError = tr("errCancelled", getLang());
    } else if (session.profile && hasLiveToken("https://www.googleapis.com/auth/drive.appdata") && !session.pulledCloudThisSession && navigator.onLine) {
      // Pull automat la refresh dacă sesiunea e activă, ca editările locale să nu suprascrie Drive-ul
      pullCloudState(true);
    }

    global.addEventListener("online", function () {
      if (session.dirtyCloud && hasLiveToken("https://www.googleapis.com/auth/drive.appdata")) {
        pushCloudState(true);
      }
      if (session.dirtyCal && hasLiveToken(global.AZ_CONFIG.scopeCalendar)) {
        syncToGoogleCalendar(true);
      }
    });

    global.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });

    refreshAllUI();
  }

  global.AZGoogle = {
    GOOGLE_SVG: GOOGLE_SVG,
    init: init,
    signIn: signIn,
    signOut: signOut,
    syncToGoogleCalendar: syncToGoogleCalendar,
    pullCloudState: pullCloudState,
    pushCloudState: pushCloudState,
    notifyStateChanged: notifyStateChanged,
    renderTopButton: renderTopButton,
    renderSyncBar: renderSyncBar,
    openModal: openModal,
    closeModal: closeModal,
    isInAppBrowser: isInAppBrowser,
    getProfile: function () { return session.profile; },
    // Expus pentru teste automate de contract
    _test: {
      buildDesiredCalendarEvents: buildDesiredCalendarEvents,
      mergeDomainStates: mergeDomainStates,
      handleTokenReceived: handleTokenReceived,
      getSession: function () { return session; }
    }
  };
})(window);
