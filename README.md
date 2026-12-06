# Kaizen System – Calisthenics PWA

## Deploy (einmalig, ca. 5 Min)
1. Ordner entpacken, Terminal öffnen, in den Ordner wechseln.
2. `./deploy.sh` ausführen. Beim ersten Mal fragt Vercel nach dem Login.
3. Die angezeigte URL auf dem iPhone in **Safari** öffnen → Teilen → **Zum Home-Bildschirm**.
4. App vom Home-Bildschirm öffnen → Profil → **Benachrichtigungen aktivieren** → „Test senden“.

Später nach Änderungen nur noch: `npx vercel --prod` (bzw. `SKIP_KEYS=1 ./deploy.sh`).

## Wie die Push-Nachrichten funktionieren
- `api/subscribe` speichert dein Push-Abo + Quest-Tage/Uhrzeit in Upstash Redis.
- `vercel.json` enthält 18 Cron-Jobs (je einer pro Stunde, jeder läuft 1× täglich – erlaubt im kostenlosen Hobby-Plan). Jeder ruft `api/cron` auf.
- `api/cron` schickt an Quest-Tagen zur gewählten Stunde eine Erinnerung (nicht, wenn du schon trainiert hast) und um 20 Uhr eine Warnung, wenn deine Serie in Gefahr ist.
- Auf Hobby kommen Crons irgendwann innerhalb der Stunde – deshalb „18:00–18:59“.

## Daten
Dein Fortschritt liegt lokal auf dem iPhone (localStorage der Home-Bildschirm-App). Backup: Profil → Sicherung → Kopieren.

Übungsfotos: free-exercise-db (Public Domain).
