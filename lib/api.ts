import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { pruefePin } from "@/lib/auth";
import { istPinGesperrt, zaehleFalschePin } from "@/lib/ratelimit";
import { codeSchema, normalisiereCode, pinSchema } from "@/lib/schemas";
import { KonfigurationsFehler, ladeMeta } from "@/lib/store";
import type { TurnierMeta } from "@/types/turnier";

/** Einheitliche Fehlerantwort `{ fehler }`. */
export function fehler(meldung: string, status: number, headers?: HeadersInit): NextResponse {
  return NextResponse.json({ fehler: meldung }, { status, headers });
}

/** Fängt erwartbare Fehler ab: fehlende Konfiguration, ungültige Eingaben. Alles andere wird 500. */
export async function mitFehlerbehandlung(handler: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await handler();
  } catch (e) {
    if (e instanceof KonfigurationsFehler) return fehler(e.message, 503);
    if (e instanceof ZodError) return fehler(e.issues[0]?.message ?? "Ungültige Eingabe", 400);
    console.error(e);
    return fehler("Interner Fehler", 500);
  }
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unbekannt";
}

export async function leseJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ZodError([{ code: "custom", message: "Ungültiger Anfragetext (JSON erwartet)", path: [] }]);
  }
}

export function parseCode(roh: string): string {
  return codeSchema.parse(normalisiereCode(roh));
}

/** Prüft Header `x-pin` mit Rate-Limit auf falsche Versuche. Gibt Meta zurück oder eine fertige Fehlerantwort. */
export async function erfasserPruefen(req: Request, code: string): Promise<{ meta: TurnierMeta } | { antwort: NextResponse }> {
  const ip = clientIp(req);
  if (await istPinGesperrt(ip, code)) {
    return { antwort: fehler("Zu viele falsche PINs. Bitte in ein paar Minuten erneut versuchen.", 429) };
  }
  const meta = await ladeMeta(code);
  if (!meta) return { antwort: fehler("Turnier nicht gefunden (oder nach 7 Tagen gelöscht).", 404) };

  const pin = pinSchema.safeParse(req.headers.get("x-pin") ?? "");
  if (!pin.success || !(await pruefePin(pin.data, meta.pinHash, meta.pinSalt))) {
    await zaehleFalschePin(ip, code);
    return { antwort: fehler("Falsche PIN.", 401) };
  }
  return { meta };
}
