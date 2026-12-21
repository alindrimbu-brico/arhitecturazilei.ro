/* =========================================================
   Arhitectura Zilei — Configurație comună (site + PWA)
   ========================================================= */
(function (global) {
  "use strict";

  var DEV_HOSTS = { localhost: true, "127.0.0.1": true, "[::1]": true };

  var CONFIG = {
    version: "2.0.0",
    // OAuth 2.0 Web Client ID din Google Cloud Console (proiect „Arhitectura Zilei”).
    // Este un identificator public (nu secret); originea autorizată: https://arhitecturazilei.ro
    googleClientId: "424351831437-hk8hrrmudrcdu2h1hsk1d9kpt9moi7g4.apps.googleusercontent.com",
    calendarName: "Arhitectura Zilei",
    calendarDescRo: "Rutina zilnică personalizată pe arhitecturazilei.ro — notificări pe telefon și ceas.",
    calendarDescEn: "Your personalized daily routine from arhitecturazilei.ro — notifications on phone and watch.",
    appDataFile: "arhitectura-zilei-state.json",
    scopesSignIn: "openid email profile https://www.googleapis.com/auth/drive.appdata",
    scopeCalendar: "https://www.googleapis.com/auth/calendar.app.created",
    privacyUrl: "/confidentialitate/",
    termsUrl: "/termeni/",
    isDevHost: function () {
      try {
        return !!DEV_HOSTS[global.location.hostname];
      } catch (e) {
        return false;
      }
    },
    getGoogleClientId: function () {
      if (this.googleClientId && this.googleClientId.trim()) {
        return this.googleClientId.trim();
      }
      // Override permis exclusiv pe localhost / 127.0.0.1 pentru teste locale.
      if (this.isDevHost()) {
        try {
          var dev = global.localStorage.getItem("az_dev_google_client_id");
          if (dev && dev.trim()) return dev.trim();
        } catch (e) {}
      }
      return "";
    }
  };

  global.AZ_CONFIG = CONFIG;
})(window);
