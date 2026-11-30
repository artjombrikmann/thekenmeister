import { MAX_LOGO_BYTES } from "@/lib/schemas";

const ERLAUBTE_TYPEN = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_EINGABE_BYTES = 10 * 1024 * 1024;
const MAX_KANTE = 256;

function bytesVonDataUrl(dataUrl: string): number {
  return Math.floor(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);
}

/**
 * Verkleinert ein Bild im Browser auf max. 256 px und kodiert es als WebP-Data-URL (max. 60 KB).
 * SVG wird bewusst abgelehnt (Injection-Risiko). Wirft einen Error mit verständlicher Meldung.
 */
export async function logoVerkleinern(datei: File): Promise<string> {
  if (!ERLAUBTE_TYPEN.includes(datei.type)) throw new Error("Bitte ein Bild als PNG, JPG, WebP oder GIF wählen.");
  if (datei.size > MAX_EINGABE_BYTES) throw new Error("Die Datei ist zu groß (max. 10 MB).");

  let bild: ImageBitmap;
  try {
    bild = await createImageBitmap(datei);
  } catch {
    throw new Error("Das Bild konnte nicht gelesen werden.");
  }

  const faktor = Math.min(1, MAX_KANTE / Math.max(bild.width, bild.height));
  const breite = Math.max(1, Math.round(bild.width * faktor));
  const hoehe = Math.max(1, Math.round(bild.height * faktor));

  const canvas = document.createElement("canvas");
  canvas.width = breite;
  canvas.height = hoehe;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Bildverarbeitung wird von diesem Browser nicht unterstützt.");
  ctx.drawImage(bild, 0, 0, breite, hoehe);
  bild.close();

  for (const qualitaet of [0.9, 0.8, 0.7, 0.55, 0.4]) {
    const dataUrl = canvas.toDataURL("image/webp", qualitaet);
    if (!dataUrl.startsWith("data:image/webp")) {
      throw new Error("Dieser Browser kann keine WebP-Bilder erzeugen. Bitte einen anderen Browser nutzen.");
    }
    if (bytesVonDataUrl(dataUrl) <= MAX_LOGO_BYTES) return dataUrl;
  }
  throw new Error("Das Logo ist auch verkleinert zu groß (max. 60 KB). Bitte ein einfacheres Bild wählen.");
}
