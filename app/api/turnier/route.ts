import { NextResponse } from "next/server";
import { clientIp, fehler, leseJson, mitFehlerbehandlung } from "@/lib/api";
import { erzeugePin, hashePin } from "@/lib/auth";
import { korrigiereAkzent, korrigierePrimaer } from "@/lib/farben";
import { darfAnlegen } from "@/lib/ratelimit";
import { MAX_META_BYTES, pruefeLogo, turnierAnlegenSchema } from "@/lib/schemas";
import { legeTurnierAn } from "@/lib/store";
import type { Sponsor, TurnierMeta } from "@/types/turnier";

export const dynamic = "force-dynamic";

/** Leere Texte weglassen, damit nichts Leeres gespeichert oder angezeigt wird. */
const oderUndefined = (wert: string | undefined) => (wert ? wert : undefined);

export function POST(req: Request) {
  return mitFehlerbehandlung(async () => {
    if (!(await darfAnlegen(clientIp(req)))) {
      return fehler("Zu viele neue Turniere von dieser Adresse. Bitte später erneut versuchen.", 429);
    }

    const eingabe = turnierAnlegenSchema.parse(await leseJson(req));

    const logos = [eingabe.logo, ...eingabe.sponsoren.map((s) => s.logo)].filter((l): l is string => l !== undefined);
    if (!logos.every(pruefeLogo)) return fehler("Ein Logo ist kein gültiges WebP-Bild oder größer als 60 KB.", 400);

    const pin = erzeugePin();
    const sponsoren: Sponsor[] = eingabe.sponsoren.map((s) => ({
      name: s.name,
      claim: oderUndefined(s.claim),
      aktion: oderUndefined(s.aktion),
      logo: s.logo,
    }));

    const meta: TurnierMeta = {
      name: eingabe.name,
      vereinsname: eingabe.vereinsname,
      kastenGroesse: eingabe.kastenGroesse,
      // Zu dunkle Vereinsfarben werden automatisch aufgehellt (Kontrast, siehe lib/farben.ts).
      farbePrimaer: korrigierePrimaer(eingabe.farbePrimaer),
      farbeAkzent: korrigiereAkzent(eingabe.farbeAkzent),
      logo: eingabe.logo,
      teams: eingabe.teams.map((t, i) => ({ id: `t${i + 1}`, name: t.name })),
      ...(await hashePin(pin)),
      timer: { dauerSek: eingabe.dauerMin * 60, status: "bereit" },
      sponsoren,
      erstelltAmMs: Date.now(),
    };

    if (Buffer.byteLength(JSON.stringify(meta)) > MAX_META_BYTES) {
      return fehler("Die Turnierdaten sind zu groß (zu viele oder zu große Logos).", 413);
    }

    const code = await legeTurnierAn(meta);
    return NextResponse.json({ code, pin }, { status: 201 });
  });
}
