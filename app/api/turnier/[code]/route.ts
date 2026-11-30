import { NextResponse } from "next/server";
import { fehler, mitFehlerbehandlung, parseCode } from "@/lib/api";
import { baueStand } from "@/lib/stand";
import { ladeRohstand, ladeVersion } from "@/lib/store";

export const dynamic = "force-dynamic";

type Kontext = { params: Promise<{ code: string }> };

export function GET(req: Request, { params }: Kontext) {
  return mitFehlerbehandlung(async () => {
    const code = parseCode((await params).code);
    const jetztMs = Date.now();

    // Billiger Vorab-Check: bei unverändertem Stand genügt ein einziger Redis-Befehl.
    const version = await ladeVersion(code);
    if (version === null) return fehler("Turnier nicht gefunden (oder nach 7 Tagen gelöscht).", 404);

    const etag = `W/"${version}"`;
    const serverZeit = { "x-server-now": String(jetztMs) };
    if (req.headers.get("if-none-match") === etag) {
      return new NextResponse(null, { status: 304, headers: { ETag: etag, ...serverZeit } });
    }

    const roh = await ladeRohstand(code);
    if (!roh) return fehler("Turnier nicht gefunden (oder nach 7 Tagen gelöscht).", 404);

    const stand = baueStand(code, roh, jetztMs);
    return NextResponse.json(stand, {
      headers: { ETag: `W/"${stand.version}"`, "Cache-Control": "no-cache", ...serverZeit },
    });
  });
}
