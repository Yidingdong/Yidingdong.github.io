# Website (www.itsyid.com)

Persönliche Website von Yiding Ma. Statisches HTML, CSS und JavaScript ohne Build, dreisprachig (DE/EN/ZH), gehostet über GitHub Pages.

> **Tags:** #privat #aktiv

- **Details:** `README.md` (Aufbau, Regeln, Entscheidungen) und `TODO.md` (offene Inhalte).
- **Das Repo ist öffentlich.** Nichts Privates in Dateien oder Commits schreiben, auch nicht in `.ai/`. Commits nur mit der noreply-Adresse von GitHub.

## Branches
- `main`: Entwicklung. „Push“ heißt immer nur `main`.
- `master`: live. Nur auf ausdrücklichen Wunsch („deploy“, „veröffentlichen“): `deploy_to_master.sh`, prüfen, committen, `publish_master.sh`.
- `README.md`, `TODO.md`, `AGENTS.md`, `CLAUDE.md` und `.ai/` gehören nie auf `master`.

## Regeln
- Alle Texte stammen wörtlich von Yiding. Fehlendes bleibt `[Platzhalter]`, nichts erfinden.
- `data-under-review` blendet Unfertiges aus. Erst entfernen, wenn der Inhalt freigegeben ist.
- Anführungszeichen in `data-*`-Attributen als `&quot;` schreiben, nie `\"`.
- Bei geänderten CSS- oder JS-Dateien die Version (`?v=...`) in den HTML-Dateien erhöhen.

## Testen
`python -m http.server 8931 --bind 127.0.0.1`, dann `http://127.0.0.1:8931/`. Ausgeblendetes zeigt diese Zeile in der Browser-Konsole:
`document.querySelectorAll('[data-under-review]').forEach(e => e.removeAttribute('data-under-review'))`

## Probleme
| Symptom | Ursache | Lösung | Status |
|---|---|---|---|
| Timeline-Filter ohne Treffer | Filter im April 2026 umbenannt, `data-tags` der Einträge nicht | `scholarship` vergeben; Filter ohne Einträge blendet `timeline.js` aus | teilweise: Zuordnung für Berufs-/Praxiserfahrung, Skills und Meilensteine fehlt |
| YEEP-Text brach nach „Start-Up“ ab | `\"` beendet ein HTML-Attribut | `&quot;` | gelöst 27.12.2026 |
| „Zurück“ verließ die Seite nach Direktlink | `history.back()` ohne eigenen Verlaufseintrag | `dismissOverlay()` | gelöst 27.12.2026 |
| `#Frühstudium` öffnete per Link nicht | Umlaut im Hash kodiert | `decodeURIComponent` | gelöst 27.12.2026 |
| Text nach Sprachwechsel oder Drehen abgeschnitten | feste `max-height` offener Gruppen | nach der Animation `none` | gelöst 27.12.2026 |
