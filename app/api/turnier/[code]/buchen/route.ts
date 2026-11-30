import { NextResponse } from "next/server";
import { erfasserPruefen, fehler, leseJson, mitFehlerbehandlung, parseCode } from "@/lib/api";
import { buchenBodySchema } from "@/lib/schemas";
import { buche, storniere } from "@/lib/store";

export const dynamic = "force-dynamic";

type Kontext = { params: Promise<{ code: string }> };

/**
 * Buchung `{ id, teamId, stubbis }` oder Storno `{ stornoId }`.
 * Bewusst auch nach Timer-Ablauf erlaubt: Die Sperre ("Nachbuchen erlauben") ist Sache der Eingabe-UI,
 * und Buchungen aus der Offline-Queue müssen auch verspätet ankommen dürfen.
 */
export function POST(req: Request, { params }: Kontext) {
  return mitFehlerbehandlung(async () => {
    const code = parseCode((await params).code);
    const auth = await erfasserPruefen(req, code);
    if ("antwort" in auth) return auth.antwort;
    const { meta } = auth;

    const body = buchenBodySchema.parse(await leseJson(req));

    if ("stornoId" in body) {
      const entfernt = await storniere(code, body.stornoId);
      // Bereits storniert ist kein Fehler: so bleibt ein erneut gesendetes Storno harmlos.
      return NextResponse.json({ ok: true, entfernt });
    }

    if (!meta.teams.some((t) => t.id === body.teamId)) return fehler("Unbekanntes Team.", 400);
    if (body.stubbis !== 1 && body.stubbis !== meta.kastenGroesse) {
      return fehler(`Erlaubt sind 1 Stubbi oder 1 Kasten (${meta.kastenGroesse}).`, 400);
    }

    const neu = await buche(code, body.id, body.teamId, body.stubbis, Date.now());
    return NextResponse.json({ ok: true, doppelt: !neu });
  });
}
