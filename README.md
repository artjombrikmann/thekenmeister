# Thekenmeister

Spaß-Tool für Vereinsturniere: An der Theke wird gezählt, welche Mannschaft wie viele Stubbis trinkt. Präsentiert von Rheinschleife Digital.

Die verbindliche Arbeitsgrundlage ist [CLAUDE.md](CLAUDE.md). Design-Referenzen liegen in `docs/` (`DESIGN.md`, `referenz/`).

## Entwicklung

```bash
npm install
cp .env.example .env.local   # Upstash-Zugangsdaten eintragen
npm run dev
```

Vor jedem Commit: `npx tsc --noEmit`, `npx eslint .`, `npm run build`.

## Offene Punkte

- **Upstash Redis fehlt noch.** Ohne `UPSTASH_REDIS_REST_URL` und `UPSTASH_REDIS_REST_TOKEN` antworten alle API-Routen mit
  `503 { "fehler": "Speicher ist nicht konfiguriert ..." }`. Die Datenbank (EU-Region) wird über den Vercel Marketplace angelegt,
  die Variablen werden dort automatisch gesetzt. Lokal gehören sie in `.env.local`.
- Weitere offene Punkte stehen in CLAUDE.md, Abschnitt 13.

## Stand

Phase 1 (Fundament): API, Speicher, Startseite, `/neu` mit Ergebnisseite.
Anzeige (Phase 2) und Eingabe-PWA (Phase 3) folgen. Bis dahin führen "Eingabe öffnen" und "Anzeige öffnen" auf 404.
