import { z } from "zod";

/** Alphabet ohne 0 O 1 I L (Verwechslungsgefahr). */
export const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_REGEX = new RegExp(`^[${CODE_ALPHABET}]{4}-[${CODE_ALPHABET}]{4}$`);

export const MAX_LOGO_BYTES = 60 * 1024;
export const MAX_META_BYTES = 300 * 1024;
export const MAX_TEAMS = 10;
export const MAX_SPONSOREN = 3;

// Steuerzeichen sind verboten, alles andere (auch Emoji) ist erlaubt und wird nur als Text angezeigt.
const KEINE_STEUERZEICHEN = /^[^\u0000-\u001F\u007F]*$/;

const text = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label}: höchstens ${max} Zeichen`)
    .regex(KEINE_STEUERZEICHEN, `${label}: ungültige Zeichen`);

const pflichtText = (max: number, label: string) => text(max, label).min(1, `${label} fehlt`);

export const codeSchema = z.string().regex(CODE_REGEX, "Ungültiger Turnier-Code");

export function normalisiereCode(roh: string): string {
  let code = roh;
  try {
    code = decodeURIComponent(roh);
  } catch {
    // Rohwert behalten, die Prüfung lehnt ihn ab.
  }
  return code.trim().toUpperCase();
}

export const pinSchema = z.string().regex(/^\d{4}$/, "Die PIN besteht aus 4 Ziffern");

export const farbeSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Farbe muss wie #1AA3E8 aussehen");

/** Logo: WebP-Data-URL, max. 60 KB. Den Inhalt (Magic Bytes) prüft `pruefeLogo`. */
export const logoSchema = z
  .string()
  .max(Math.ceil((MAX_LOGO_BYTES * 4) / 3) + 64, "Logo ist zu groß (max. 60 KB)")
  .regex(/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/, "Logo muss ein WebP-Bild sein");

/** Prüft Größe und WebP-Signatur (RIFF....WEBP). */
export function pruefeLogo(dataUrl: string): boolean {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length > MAX_LOGO_BYTES || bytes.length < 12) return false;
  return bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
}

export const sponsorSchema = z.object({
  name: pflichtText(40, "Sponsorname"),
  claim: text(90, "Claim"),
  aktion: text(30, "Aktion"),
  logo: logoSchema.optional(),
});

export const turnierAnlegenSchema = z.object({
  name: pflichtText(60, "Turniername"),
  vereinsname: pflichtText(60, "Vereinsname"),
  dauerMin: z
    .number({ message: "Dauer fehlt" })
    .int("Dauer in ganzen Minuten")
    .min(1, "Mindestens 1 Minute")
    .max(480, "Höchstens 480 Minuten"),
  kastenGroesse: z
    .number({ message: "Kastengröße fehlt" })
    .int("Ganze Zahl")
    .min(2, "Mindestens 2")
    .max(100, "Höchstens 100"),
  farbePrimaer: farbeSchema,
  farbeAkzent: farbeSchema,
  logo: logoSchema.optional(),
  teams: z
    .array(z.object({ name: pflichtText(30, "Teamname") }))
    .min(2, "Mindestens 2 Teams")
    .max(MAX_TEAMS, `Höchstens ${MAX_TEAMS} Teams`)
    .refine(
      (teams) => new Set(teams.map((t) => t.name.toLowerCase())).size === teams.length,
      "Teamnamen müssen verschieden sein",
    ),
  sponsoren: z.array(sponsorSchema).max(MAX_SPONSOREN, `Höchstens ${MAX_SPONSOREN} Sponsoren`),
});

export type TurnierAnlegen = z.infer<typeof turnierAnlegenSchema>;

export const buchungSchema = z.strictObject({
  id: z.uuid("Ungültige Buchungs-ID"),
  teamId: z.string().regex(/^t\d{1,2}$/, "Ungültiges Team"),
  stubbis: z.number().int().min(1).max(100),
});

export const stornoSchema = z.strictObject({
  stornoId: z.uuid("Ungültige Buchungs-ID"),
});

export const buchenBodySchema = z.union([buchungSchema, stornoSchema]);

export const timerBodySchema = z.strictObject({
  aktion: z.enum(["start", "pause", "reset"]),
  dauerSek: z
    .number()
    .int()
    .min(60)
    .max(480 * 60)
    .optional(),
});
