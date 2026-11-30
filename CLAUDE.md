# CLAUDE.md: Thekenmeister (Arbeitstitel)

Arbeitsanweisung für Claude Code. Diese Datei im Projekt-Root ablegen. Sie ist die verbindliche Grundlage für alle Entscheidungen im Projekt.

## 1. Was wird gebaut?

Ein Spaß-Tool für Vereinsturniere (Alte Herren). An der Theke wird gezählt, welche Mannschaft wie viele Getränke trinkt.

- **Eingabe** (Handy, PWA): Ein Erfasser tippt pro Mannschaft `+1 Stubbi` oder `+1 Kasten`.
- **Anzeige** (Beamer/Laptop/TV): Live-Ranking im Mentimeter-Stil mit Balken, großem Timer und Siegeransicht.
- **Jeder Verein** legt sein Turnier selbst an (Name, Teams, Timer, Logo, Farben) und bekommt Code + PIN.
- **Sponsor-Eintrag** (1 bis 3 Sponsoren pro Turnier) wird dauerhaft auf der Anzeige und in der Siegeransicht gezeigt.
- Daten verschwinden nach 7 Tagen automatisch. Kein Login, kein Export, nur Live-Stand.

Ton: locker, vereinsfreundlich, ohne Druck. Es gibt immer die Gleichwertigkeit alkoholfreier Stubbis (Zählung zählt "Stubbi", nicht "Bier").

Das Design liegt als Canvas vor (Artboards: Eingabe, Anzeige live, Siegeransicht). Es ist die visuelle Referenz. Farben, Abstände, Typografie und Zustände werden daraus übernommen.
Stilgrundlage ist "Vereinsheim Rustikal & Stadion-Display" (kräftiger Stadion-Look, dunkle Flächen, Versalien). Die zugehörige `DESIGN.md` aus dem Stitch-Export ist die Detailreferenz für Komponenten, Typografie-Skala und Elevation und liegt im Projekt unter `docs/DESIGN.md`. **Die Farben in der `DESIGN.md` (Bernstein/Gold) sind durch die Rheinschleife-Digital-Farben in Abschnitt 8 ersetzt.**

**Marke:** Die App erscheint immer als "Thekenmeister, präsentiert von Rheinschleife Digital" mit dem Rheinschleife-Logo-Icon (`public/brand/rheinschleife-icon.png`, Kopfleiste von Eingabe, Anzeige und Siegeransicht). Es gibt **kein** Vereins-Preset und keinen festen Vereinsnamen in der Oberfläche. Der Vereinsname kommt nur aus dem Turnier-Formular.
Aus den Stitch-Entwürfen **nicht** übernommen: Euro-Beträge, Bons, Kasse/Turnier-Topf, Meter-Wertung, Strafen, Teamprofile, Navigation mit mehreren Bereichen. Gezählt wird ausschließlich in Stubbis.

## 2. Festgelegte Entscheidungen (nicht ohne Rückfrage ändern)

| Thema | Entscheidung |
|---|---|
| Wertung | Reine Menge in Stubbis. 1 Kasten = 24 Stubbis (pro Turnier einstellbar, Default 24) |
| Anzeige | Balken relativ zum Führenden (100 %), live nach Menge sortiert |
| Timer | Vom Erfasser gesetzt, läuft groß in der Anzeige, danach Siegeransicht |
| Erfasser | Einer, per PIN |
| Marke | Fest: "Thekenmeister, präsentiert von Rheinschleife Digital" mit Logo-Icon in der Kopfleiste |
| Farben | Rheinschleife-Digital-Palette (Navy, Blau `#1AA3E8`, Türkisgrün `#2DD4A7`). Optional pro Turnier überschreibbar (Primär-/Akzentfarbe), Default ist die Firmenpalette |
| Sponsor | 1 bis 3 Einträge pro Turnier: Name, Claim/Aktionstext, Logo, optionaler Aktions-Chip. Immer sichtbar, rotiert bei mehreren |
| Stil | Stadion-Display: dunkles Navy, Barlow Condensed + Inter, kleine Radien (4/8 px), kräftige Buttons |
| Speicher | Upstash Redis (EU-Region), TTL 7 Tage |
| Sync | Polling (Beamer 2 s, Zuschauer 5 s), Offline-Queue in der Eingabe |
| Hosting | Vercel, eine URL für alle Vereine |
| Kein | Supabase, Login, Export, Tracking, Cookie-Banner |

## 3. Stack

```
Next.js (aktueller App Router) + TypeScript (strict, kein any)
Tailwind CSS
lucide-react (Icons)
react-hook-form + zod
@upstash/redis + @upstash/ratelimit
qrcode (QR im Browser erzeugen, kein Drittanbieter)
@fontsource/barlow-condensed + @fontsource/inter  (selbst gehostet, KEIN next/font/google)
idb-keyval (IndexedDB-Queue, klein und ausreichend)
Vercel (Hosting), GitHub (Versionierung)
```

Neue Abhängigkeiten nur nach Rückfrage.

## 4. Projektstruktur

```
app/
  page.tsx                          Startseite: "Neues Turnier" + Kurzanleitung
  neu/page.tsx                      Turnier anlegen (Formular)
  eingabe/[code]/page.tsx           Erfassungsmaske (PWA, PIN)
  anzeige/[code]/page.tsx           Board Beamer/TV
  zuschauer/[code]/page.tsx         Board für Handys (Polling 5 s), optional in Phase 3
  api/turnier/route.ts              POST: Turnier anlegen
  api/turnier/[code]/route.ts       GET: Stand (öffentlich, ETag)
  api/turnier/[code]/buchen/route.ts   POST: Buchung / Storno (PIN)
  api/turnier/[code]/timer/route.ts    POST: start | pause | reset (PIN)
  manifest.ts, icon.png, apple-icon.png, robots.ts
components/
  anzeige/   Board, StatusLeiste, TeamZeile, Timer, SiegerAnsicht, ThekenFunk, SponsorBlock, QrBlock
  eingabe/   TeamKarte, TimerSteuerung, BuchungsListe, SyncStatus, PinDialog
  layout/    Header, Footer
  ui/        Button, Input, FarbWaehler
lib/
  store.ts          Redis-Zugriff (einzige Stelle, die Redis kennt)
  schemas.ts        Zod-Schemas (Client + Server gemeinsam)
  auth.ts           PIN-Hashing und -Prüfung
  ratelimit.ts      Limits pro IP
  format.ts          Stubbis zu "2 Kästen + 5 Stubbis"
  ranking.ts        Sortierung, Prozentbalken, Gleichstand, Vorsprung/Rückstand
  ticker.ts         Theken-Funk-Meldungen aus Buchungen und Ranking ableiten
  timer.ts          Restzeit aus endsAt/pausedRemainingMs
  farben.ts         Kontrastprüfung (WCAG), Farbableitung
  logo.ts           Logo im Browser verkleinern (Canvas, WebP)
  queue.ts          Offline-Queue (IndexedDB)
hooks/
  usePolling.ts, useWakeLock.ts, useReducedMotion.ts
types/
public/
```

## 5. Datenmodell (Redis)

Kein Datenbankschema nötig. Pro Turnier mehrere Keys mit gleichem Präfix, alle mit TTL 7 Tage (bei jedem Schreibzugriff erneuern):

- `t:<code>:meta` (JSON): `{ name, vereinsname, kastenGroesse, farbePrimaer, farbeAkzent, logo?, teams: [{id,name}], pinHash, pinSalt, timer: {dauerSek, status: "bereit"|"laeuft"|"pausiert"|"beendet", endetAmMs?, restMs?}, sponsoren: [{name, claim?, aktion?, logo?}] (max. 3), version, erstelltAmMs }`
- `t:<code>:b` (Hash): Feld = Buchungs-ID (UUID vom Client), Wert = `"<teamId>:<stubbis>:<zeitstempelMs>"` (Zeitstempel für die Liste "Letzte Buchungen" und den Theken-Funk)

Begründung der Aufteilung: Buchungen kommen aus einer Offline-Queue und können doppelt gesendet werden. `HSETNX` auf die Buchungs-ID macht das Nachsenden idempotent. Storno = `HDEL`. Teamstände werden beim Lesen aus dem Hash summiert (wenige hundert Einträge, unkritisch).

Regeln:
- **Code**: 8 Zeichen, Alphabet ohne `0 O 1 I L`, Format `K7M2-QX9P`. Bei Kollision neu würfeln.
- **PIN**: 4 Ziffern, zufällig erzeugt, nur gehasht gespeichert (scrypt oder SHA-256 mit Salt). Klartext wird nur einmal bei der Anlage angezeigt.
- **Logos** (Verein und Sponsoren): im Browser auf max. 256 px verkleinern, als WebP-Data-URL (max. 60 KB je Logo) im `meta` speichern. Serverseitig Größe und MIME prüfen. Kein SVG-Upload (Injection-Risiko). Gesamtgröße von `meta` begrenzen (z. B. 300 KB).
- **Sponsoren-Texte**: Name max. 40 Zeichen, Claim max. 90, Aktion max. 30. Nur Text, nie als HTML rendern (React escaped, kein `dangerouslySetInnerHTML`).
- **Timer**: nur `endetAmMs` (Serverzeit) und `restMs` speichern, nie einen herunterlaufenden Zähler. Clients berechnen die Restzeit aus `endetAmMs - serverNow`. Der GET liefert `serverNowMs` mit, damit abweichende Geräteuhren korrigiert werden können.
- **Stand-Antwort** enthält `version`. Der Client sendet `If-None-Match`, der Server antwortet bei Gleichstand mit 304. Das spart Datenvolumen und Redis-Befehle.

## 6. API

| Route | Auth | Zweck |
|---|---|---|
| `POST /api/turnier` | Rate-Limit pro IP (z. B. 5 pro Stunde) | Legt Turnier an, antwortet mit `code` und `pin` (einmalig) |
| `GET /api/turnier/[code]` | öffentlich | Meta ohne `pinHash` (inkl. Sponsoren), Teamstände, Gesamtsumme, Timer, die letzten 10 Buchungen, `serverNowMs`, ETag |
| `POST /api/turnier/[code]/buchen` | Header `x-pin` | Body: `{ id, teamId, stubbis }` oder `{ stornoId }` |
| `POST /api/turnier/[code]/timer` | Header `x-pin` | Body: `{ aktion: "start"|"pause"|"reset", dauerSek? }` |

Alle Eingaben serverseitig mit Zod validieren (Längen, Wertebereiche, erlaubte Zeichen). `stubbis` ist 1 oder `kastenGroesse`. Fehlerantworten einheitlich als `{ fehler: string }` mit passendem Statuscode. Falsche PINs rate-limiten (z. B. 10 Versuche pro 10 Minuten pro IP und Code).

Fehlen die Upstash-Umgebungsvariablen, geben die Routen einen sauberen Fehler zurück statt abzustürzen, und die README vermerkt es als offenen Punkt.

## 7. Verhalten der Bildschirme

### Eingabe (Handy, Hochformat, scrollbar)
- Kopfleiste: Rheinschleife-Logo-Icon, "Thekenmeister", darunter "präsentiert von Rheinschleife Digital". Darunter Status-Pill "Live-Terminal", Turniername mit Code und Sync-Status ("Synchron" / "3 ausstehend" / "offline").
- Timer-Block: Restzeit groß in Akzentfarbe, Start/Pause/Weiter. Bei Ablauf wird die Eingabe gesperrt, mit Schalter "Nachbuchen erlauben".
- Pro Team eine Karte: Name, Stand-Chip ("2 Kästen + 5 Stubbis"), Buttons `+1 Stubbi` (sekundär) und `+1 Kasten` (primär). **Ein Tipp = eine Buchung**, kein Zwischenschritt. Touch-Ziele mindestens 56 px. Gedrückt-Effekt: Button rutscht 2 px nach unten.
- **Letzte Buchungen**: die letzten 4 Buchungen mit Uhrzeit, Team, Art (+1 Stubbi/+1 Kasten) und **Storno-Button pro Zeile** (storniert genau diese Buchung per ID). Leerzustand: "Noch keine Buchung."
- Buchungen landen **zuerst in der lokalen Queue** und werden im Hintergrund gesendet. Die UI reagiert sofort (optimistisch). Bei Fehler bleibt die Buchung in der Queue, mit Retry und Backoff.
- Wake Lock aktiv. PWA mit Manifest installierbar, Service Worker nur für App-Shell, **keine Caches für API-Antworten**.
- PIN-Abfrage beim ersten Öffnen, danach lokal gemerkt (`localStorage`).

### Anzeige (Beamer, 16:9)
- **Kopfleiste** (edge-to-edge, 2 px Primärfarbe als Unterkante): Rheinschleife-Logo-Icon, "Thekenmeister" mit "präsentiert von Rheinschleife Digital", rechts Live-Stand und Code. Ein optionales Vereinslogo erscheint in der Statuszeile neben dem Turniernamen.
- **Statuszeile**: Pill "Live" (pulsierender Punkt, bei `prefers-reduced-motion` statisch), Turniername, **"Gesamt gezapft"** (Summe aller Teams als "6 Kästen + 10 Stubbis" plus Stubbis-Zahl), **Restzeit** groß mit Uhr-Icon (tabellarische Ziffern).
- **Rangliste**, live nach Menge sortiert:
  - Platz 1: größere Karte mit 6 px Akzent-Kante, warmem Glow, Kronen-Icon und Pill "Tabellenführer". Unterzeile zeigt Stand und **Vorsprung** auf Platz 2 in Akzentfarbe.
  - Platz 2 bis n: normale Karten, Unterzeile zeigt Stand und **Rückstand** auf Platz 1 in Rot (`#FF8A80`).
  - Je Zeile: Rangkachel, Teamname, Balken (relativ zum Führenden), rechts Zahlenkasten mit Gesamt-Stubbis.
  - Balkenfarben: Platz 1 Akzentfarbe, Platz 2 Silber `#CBD5E1`, Platz 3 Stahlblau `#8FB4D9`, übrige `#94A3B8`.
  - Ab 5 Teams werden die Plätze ab 4 als kompakte Kacheln im 3-Spalten-Raster gezeigt (wie im Stitch-Entwurf). Maximal 10 Teams.
- **Theken-Funk** (Ticker): eine Zeile mit automatisch erzeugten Meldungen aus `lib/ticker.ts`, z. B. "Gerade gebucht: AH Rheinblick +1 Kasten" oder "AH Zapfhahn holt auf: nur noch 12 Stubbis Rückstand". Meldungen wechseln alle 6 s (Überblendung). **Kein Dauer-Scrolling**, bei `prefers-reduced-motion` Sofortwechsel. Nur Mannschaftsnamen und Mengen, nie freie Texte von Nutzern.
- **Sponsor-Block** (unten, immer sichtbar): Logo-Kachel, Label "Offizieller Turnier-Förderer", Sponsorname, Claim und optionaler Aktions-Chip in Akzentfarbe. Bei mehreren Sponsoren wechselt der Block alle 10 s. Ohne Sponsor wird der Block ausgeblendet und die Rangliste bekommt den Platz.
- Verbindungsabbruch: dezenter Hinweis "Verbindung unterbrochen", letzter Stand bleibt sichtbar, automatischer Reconnect.
- QR-Code zur Zuschauer-Ansicht (Phase 4) klein in der Kopfleiste oder neben dem Sponsor, nur wenn Platz bleibt.
- Vollbild-Button (Fullscreen API), Cursor nach 3 s Inaktivität ausblenden. Wichtige Inhalte mit 40 px Sicherheitsrand (Beamer-Overscan).
- Skalierung: Zeilenhöhe aus verfügbarer Höhe berechnen, damit 2 bis 10 Teams ohne Scrollen passen.

### Siegeransicht (nach Timer-Ende)
- Große Siegerkarte mit 2 px Akzentrahmen und Glow: Pokal-Icon, Pill "Sieger", Teamname riesig, Endstand, Gesamt-Stubbis.
- **Gleichstand**: alle Erstplatzierten gleichwertig hervorheben, Pill "Sieger" im Plural, Karten nebeneinander.
- Darunter Plätze 2 bis 4 kompakt (Rangkachel, Name, Stand, Zahl), bei mehr Teams als Raster.
- Sponsor-Streifen unten, wie in der Live-Anzeige.
- Kurze Konfetti- oder Glow-Animation nur beim Wechsel in die Siegeransicht (max. 3 s), nicht bei `prefers-reduced-motion`.

### Turnier anlegen (`/neu`)
Ein kurzes, in Abschnitte gegliedertes Formular:
1. **Turnier**: Turniername, Vereinsname, Timer-Dauer (Voreinstellungen 30/45/60/90 min + frei), Kastengröße (Default 24).
2. **Teams**: 2 bis 10, dynamische Felder.
3. **Branding**: Vereinslogo (optional, mit Vorschau), Primär- und Akzentfarbe per Farbwähler mit **Live-Kontrastprüfung** und Live-Vorschau eines Balkens.
4. **Sponsor** (optional, bis 3): Name, Claim, Aktions-Chip, Logo. Hinweis im Formular: "Wird auf Anzeige und Siegeransicht gezeigt."
Danach Ergebnisseite mit Code, PIN, zwei großen Buttons "Eingabe öffnen" und "Anzeige öffnen" sowie QR-Code für das Handy. Die Seite macht klar: PIN notieren, sie wird nicht erneut angezeigt.
Farben-Vorauswahl: Rheinschleife-Palette. Kein Vereins-Preset.

## 8. Design-Vorgaben

Referenz sind das Canvas und `docs/DESIGN.md` (Komponenten und Typografie; Farben gelten aus diesem Abschnitt). Verbindliche Tokens (als Tailwind-Theme und CSS-Variablen anlegen):

**Flächen**
- Grund `#0A1020`, Kopfleiste/Eingabefelder `#0F172A` (Navy aus dem Logo), Karten `#16213A`, tiefste Fläche (Zahlenkästen) `#070C18`
- Rahmen `#26344F`, Sponsor-/Chip-Rahmen `#34466A`, Theken-Funk-Label-Fläche `#0E2A44`
- Elevation: 1 px Rahmen, kein weicher Schatten. Führender und Sieger bekommen Glow `0 0 24px rgba(26,163,232,0.25), 0 4px 12px rgba(0,0,0,0.6)`.

**Text**
- Haupttext `#F8FAFC`, gedämpft `#94A3B8`, sekundär `#CBD5E1`

**Vereinsfarben (pro Turnier überschreibbar)**
- `--verein-primaer` Default `#1AA3E8` (Logo-Blau: Buttons, Kopfleisten-Kante, Labels, aktive Zustände), Text darauf `#0F172A`
- `--verein-akzent` Default `#2DD4A7` (Logo-Türkisgrün: Platz 1, Timer, Sieger, Aktions-Chip)
- Herkunft: Navy `#0F172A` und Verlauf Blau/Grün stammen aus dem Rheinschleife-Logo, `<DIGITAL/>`-Tiefblau `#0068A0` ist für helle Flächen reserviert (Datenschutz-/Impressumsseiten, falls hell gestaltet)

**Status**
- Live-Pill: Hintergrund `#2A1215`, Text `#FF8A80`, 6 bis 8 px Punkt in Akzentfarbe
- Storno/Rückstand: Text `#FF8A80`, Hintergrund `#2A1215`, Rahmen `#93000A`
- Erfolg/Sync: `#5FD38D`

**Typografie** (nur diese zwei Familien, selbst gehostet via `@fontsource`)
- Barlow Condensed (700/800, meist **Versalien**): Überschriften, Zahlen, Labels, Buttons. Labels mit Laufweite 0.06 bis 0.1 em.
- Inter (400/500/600): Fließtext, Eingabefelder (mindestens 16 px, verhindert Zoom auf iOS), Ticker.
- Zahlen immer mit `font-variant-numeric: tabular-nums`.
- Skala (Anzeige): Siegername 140 px, Führender 46 px, übrige Teams 34 px, Timer 52 px, Zahlenkasten 56/40 px, Labels 12 bis 15 px.

**Form**
- Radien: 4 px Buttons, Kacheln und Chips, 8 px Karten. Pills (volle Rundung) nur für Status ("Live", "Tabellenführer", "Sieger", Stand-Chips).
- Primäre Buttons: Primärfarbe, 1 px Rand in Akzentfarbe, Text `#0F172A`. Sekundär: `#0F172A`, 1,5 px Rand `#26344F`, bei Hover Rand in Primärfarbe.
- Fokusring: 2 px Akzentfarbe (`#2DD4A7`) mit 2 px Abstand.

**Regeln**
- Keine Emojis, nur Lucide-Icons. Keine Farbverläufe, keine dekorativen Animationen.
- Platzhalter für Sponsoren (Logo-Kachel mit gestricheltem Rand) nur im Formular und Leerzustand sichtbar, nie in der Live-Anzeige.
- **Kontrast**: Vereinsfarben müssen gegen den dunklen Grund mindestens 3:1 (Balken, große Flächen) bzw. 4,5:1 (Text) erreichen und Text auf Primärfarbe mindestens 4,5:1. `lib/farben.ts` prüft beim Anlegen und warnt oder hellt automatisch auf.

## 9. Barrierefreiheit, SEO, Datenschutz

- Semantisches HTML, Buttons für Aktionen, Links für Navigation, sichtbare Fokuszustände, Labels an allen Feldern.
- Rangliste mit `aria-live="polite"` nur für Platzwechsel und Sieger, nicht bei jedem Zählerstand (sonst Dauergeplapper bei Screenreadern).
- Alt-Texte: Rheinschleife-Logo "Rheinschleife Digital", Vereins- und Sponsorlogos mit deren Namen.
- `/anzeige/*`, `/eingabe/*` und `/zuschauer/*` mit `noindex` (private Turniere). Nur Startseite und `/neu` indexierbar. Metadaten und Open Graph für die Startseite.
- Keine personenbezogenen Daten: nur Teamnamen und Zähler. Keine Cookies, kein Tracking, kein Drittanbieter-Script. Karten, Fonts und QR werden lokal erzeugt bzw. selbst gehostet.
- Datenschutzerklärung und Impressum als Seiten anlegen (Inhalte liefert der Betreiber). Hinweis: Hosting bei Vercel und Redis bei Upstash (EU-Region) sind Auftragsverarbeiter und gehören in die Datenschutzerklärung.
- Secrets nur über Umgebungsvariablen: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`. Nie ins Frontend, nie ins Repo. `.env.local` in `.gitignore`.

## 10. Arbeitsweise

1. **Vor jeder Phase** kurz den Plan nennen und auf Freigabe warten, wenn eine Produktentscheidung betroffen ist.
2. In kleinen Schritten arbeiten. Nach jedem Schritt auflisten: geänderte/neue Dateien, was umgesetzt wurde, wie getestet wird.
3. Nur Dateien ändern, die für die Aufgabe nötig sind. Bestehende Funktionen nicht ohne Auftrag umbauen.
4. Kleine Komponenten, klare Namen (Deutsch für Domänenbegriffe wie `Turnier`, `Buchung`, Englisch für Technik). Kommentare nur für nicht offensichtliche Logik (z. B. Timer, Queue, Idempotenz).
5. Keine Platzhalter-Implementierungen ("TODO später"), wenn die Umsetzung möglich ist.
6. Redis-Zugriffe ausschließlich über `lib/store.ts`, damit der Speicher austauschbar bleibt.

### Phasen

**Phase 1: Fundament**
Projekt aufsetzen, Fonts via `@fontsource`, Tokens in Tailwind (aus Abschnitt 8), `lib/schemas.ts` (inkl. Sponsoren), `lib/store.ts`, `lib/auth.ts`, `lib/ratelimit.ts`, `lib/logo.ts`, API-Routen, Seite `/neu` mit Sponsor-Abschnitt und Ergebnisseite. Abnahme: Turnier anlegen, per `curl` Stand abrufen, buchen, stornieren, Timer steuern.

**Phase 2: Anzeige**
Statuszeile, Board, Balken, Ranking mit Vorsprung/Rückstand, FLIP-Animation, Timer, Theken-Funk, Sponsor-Block (inkl. Rotation), Siegeransicht inkl. Gleichstand, Vollbild, Reconnect-Hinweis, ETag-Polling. Abnahme gegen das Canvas (Anzeige live + Siegeransicht).

**Phase 3: Eingabe-PWA**
Team-Karten, Buchungsliste mit Storno, Timer-Steuerung, Queue mit Retry, Sync-Status, Wake Lock, Manifest, Icons, PIN-Dialog. Abnahme gegen das Canvas (Eingabe). Test im Flugmodus: Buchungen sammeln sich, nach Reconnect erscheinen sie genau einmal.

**Phase 4: Feinschliff**
Zuschauer-Ansicht, Kontrastprüfung, Impressum/Datenschutz, README, Deployment.

## 11. Qualitätssicherung (vor jedem Commit/Push)

```bash
npx tsc --noEmit
npx eslint .
npm run build
npm run start     # Rauchtest der Kernrouten
```

Checkliste:
- Responsive: Eingabe ab 360 px Breite, Anzeige 1280×720 bis 1920×1080 und Hochformat-Tablet
- Alle Buttons, Links und Formulare funktionieren, inkl. Lade-, Fehler-, Leer- und Offline-Zustand
- Tastaturbedienung, sichtbarer Fokus, `prefers-reduced-motion`
- Zwei parallele Turniere (zwei Codes) beeinflussen sich nicht
- Doppelt gesendete Buchung zählt nur einmal
- Falsche PIN wird abgewiesen, Rate-Limit greift
- Logo-Upload (Verein und Sponsor): Nicht-Bilder und zu große Dateien werden abgelehnt
- Sponsor-Texte mit Sonderzeichen (`<script>`, `&`, Emoji) werden als Text angezeigt, nie als HTML
- Turnier ohne Sponsor: Anzeige sieht ohne leeren Block sauber aus; mit 3 Sponsoren: Rotation funktioniert
- Beamer-Test mit 2, 4, 6 und 10 Teams ohne Scrollen und ohne abgeschnittene Namen
- Timer bleibt nach Reload und auf beiden Geräten synchron

## 12. Git und Deployment

```bash
git init
git config user.email "ECHTE-GITHUB-EMAIL"   # muss zum GitHub-Account passen (sonst "Deployment Blocked" bei Vercel)
git config user.name  "github-benutzername"
git add -A && git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<benutzername>/<repo>.git
git push -u origin main
```

Vercel: Projekt aus GitHub importieren. Upstash Redis über den Vercel Marketplace anlegen (EU-Region), die Umgebungsvariablen werden automatisch gesetzt. Nach jedem `git push` deployt Vercel neu.

Updates immer erst lokal mit `npm run build` prüfen, dann pushen.

### Stolpersteine aus früheren Projekten
- Keine `next/font/google` (Build ohne Zugriff auf Google schlägt fehl). Immer `@fontsource/*`.
- Navigation von Unterseiten: Anker immer als `/#abschnitt` und mit `next/link`.
- Beim Packen von ZIPs `.git`, `node_modules` und `.env.local` ausschließen.
- Bei hartnäckigen Build-Fehlern prüfen, ob mehrere `next dev`-Prozesse laufen.

## 13. Offene Punkte (vor Live-Gang klären)

- Endgültiger Name: Stitch-Entwurf und Canvas nutzen "Thekenmeister" (Alternative: "Durstmeister") für Header, Manifest, Metadaten
- Sponsor-Eintrag: Soll er nur im Turnier-Formular pflegbar sein, oder soll es später feste Sponsorenpakete je Verein geben?
- Logo-Dateien der Marke als SVG oder hochauflösendes PNG (aktuell liegt nur das PNG-Icon `rheinschleife-icon.png` vor) für Favicon und App-Icon
- Aktuelle Free-Tier-Grenzen von Upstash prüfen (Befehle pro Monat)
- Impressum und Datenschutzerklärung (Inhalte und rechtliche Prüfung)
- Eigene Domain (optional) bei GoDaddy auf Vercel zeigen lassen
