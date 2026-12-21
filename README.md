# Arhitectura Zilei

Rutină zilnică fundamentată pe neuroștiință, cu protocol de vizualizare ghidat, respirație dirijată, jurnal, tracker de progres, editor vizual al programului zilnic, logare opțională cu Google și sincronizare automată cu Google Calendar. Site static + PWA instalabil, fără build, fără dependențe de server.

**Live:** https://arhitecturazilei.ro

## Structura

```
index.html              versiunea în română   (https://arhitecturazilei.ro/)
en/index.html           versiunea în engleză  (https://arhitecturazilei.ro/en/)
calendar/index.html     program & Google Calendar (https://arhitecturazilei.ro/calendar/)
confidentialitate/      politica de confidențialitate (cerută pentru Google OAuth)
termeni/                termeni de utilizare
az-config.js            configurația unică (Google OAuth Client ID, nume calendar)
az-app.css              stilurile comune pentru logare Google, sincronizare și editor vizual
az-schedule.js          modelul de program zilnic, editor vizual drag/resize + bife + generator .ics
az-google.js            logare cu Google (GIS), sincronizare Drive appDataFolder & Google Calendar API
sw.js                   Service Worker offline (PWA)
site.webmanifest        instalare pe telefon (Add to Home Screen)
atelier/                Atelier AI (https://arhitecturazilei.ro/atelier/)
```

## Logare cu Google și Google Calendar

- Autentificarea folosește Google Identity Services (OAuth 2.0 direct din browser, fără secret expus pe client).
- Client ID-ul public se configurează o singură dată în `az-config.js` (`AZ_CONFIG.googleClientId`).
- Scopuri minime: `openid email profile`, `drive.appdata` (un singur fișier privat de stare între dispozitive) și `calendar.app.created` (un calendar secundar separat „Arhitectura Zilei”, fără acces la calendarul principal al utilizatorului).
- Fără conectare, aplicația rămâne 100 % funcțională local (`localStorage`, cheia `arhitectura-zilei.v1`) cu export `.ics`.

## Publicare

Orice commit pe branch-ul `main` este publicat automat de GitHub Pages în circa un minut.
