/** Kontrastprüfung (WCAG 2.x) und automatisches Aufhellen für Vereinsfarben. */

export const GRUND = "#0A1020";
export const TEXT_AUF_PRIMAER = "#0F172A";

type Rgb = [number, number, number];

function rgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hex(farbe: Rgb): string {
  return "#" + farbe.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function luminanz(farbe: string): number {
  const [r, g, b] = rgb(farbe).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function kontrast(a: string, b: string): number {
  const [hell, dunkel] = [luminanz(a), luminanz(b)].sort((x, y) => y - x) as [number, number];
  return (hell + 0.05) / (dunkel + 0.05);
}

export interface FarbPruefung {
  ok: boolean;
  /** Kontrast gegen den dunklen Grund (Balken, große Flächen: 3:1, Text: 4,5:1). */
  gegenGrund: number;
  /** Kontrast des Textes `#0F172A` auf der Farbe (für die Primärfarbe: 4,5:1). */
  textDarauf: number;
  hinweis?: string;
}

/** Die Primärfarbe trägt Text `#0F172A` und wird selbst als Label-Text genutzt, braucht also 4,5:1 in beide Richtungen. */
export function pruefePrimaer(farbe: string): FarbPruefung {
  const gegenGrund = kontrast(farbe, GRUND);
  const textDarauf = kontrast(farbe, TEXT_AUF_PRIMAER);
  const ok = gegenGrund >= 4.5 && textDarauf >= 4.5;
  return {
    ok,
    gegenGrund,
    textDarauf,
    hinweis: ok ? undefined : "Zu dunkel: Text und Balken wären auf dem dunklen Grund schlecht lesbar.",
  };
}

/** Die Akzentfarbe wird für Timer, Platz 1 und Sieger genutzt (Text auf dunklem Grund: 4,5:1). */
export function pruefeAkzent(farbe: string): FarbPruefung {
  const gegenGrund = kontrast(farbe, GRUND);
  const ok = gegenGrund >= 4.5;
  return {
    ok,
    gegenGrund,
    textDarauf: kontrast(farbe, TEXT_AUF_PRIMAER),
    hinweis: ok ? undefined : "Zu dunkel für Timer und Zahlen auf dem dunklen Grund.",
  };
}

/** Mischt die Farbe schrittweise mit Weiß, bis `bestanden` erfüllt ist. */
function hellAuf(farbe: string, bestanden: (f: string) => boolean): string {
  let aktuell = farbe.toUpperCase();
  const start = rgb(aktuell);
  for (let anteil = 0; anteil <= 1.0001 && !bestanden(aktuell); anteil += 0.04) {
    aktuell = hex(start.map((v) => v + (255 - v) * anteil) as Rgb);
  }
  return aktuell;
}

export function korrigierePrimaer(farbe: string): string {
  return hellAuf(farbe, (f) => pruefePrimaer(f).ok);
}

export function korrigiereAkzent(farbe: string): string {
  return hellAuf(farbe, (f) => pruefeAkzent(f).ok);
}
