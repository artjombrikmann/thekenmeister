import { NextResponse } from "next/server";
import { erfasserPruefen, fehler, leseJson, mitFehlerbehandlung, parseCode } from "@/lib/api";
import { timerBodySchema } from "@/lib/schemas";
import { speichereMeta } from "@/lib/store";
import { effektiverTimer } from "@/lib/timer";
import type { TimerZustand } from "@/types/turnier";

export const dynamic = "force-dynamic";

type Kontext = { params: Promise<{ code: string }> };

export function POST(req: Request, { params }: Kontext) {
  return mitFehlerbehandlung(async () => {
    const code = parseCode((await params).code);
    const auth = await erfasserPruefen(req, code);
    if ("antwort" in auth) return auth.antwort;
    const { meta } = auth;

    const { aktion, dauerSek } = timerBodySchema.parse(await leseJson(req));
    const jetztMs = Date.now();
    const aktuell = effektiverTimer(meta.timer, jetztMs);
    let neu: TimerZustand = aktuell;

    if (aktion === "start") {
      if (aktuell.status === "bereit") {
        neu = { dauerSek: aktuell.dauerSek, status: "laeuft", endetAmMs: jetztMs + aktuell.dauerSek * 1000 };
      } else if (aktuell.status === "pausiert") {
        neu = { dauerSek: aktuell.dauerSek, status: "laeuft", endetAmMs: jetztMs + (aktuell.restMs ?? 0) };
      } else if (aktuell.status === "beendet") {
        return fehler("Der Timer ist abgelaufen. Bitte zuerst zurücksetzen.", 409);
      }
      // läuft bereits: nichts zu tun (erneutes Senden ist harmlos)
    } else if (aktion === "pause") {
      if (aktuell.status === "laeuft") {
        neu = {
          dauerSek: aktuell.dauerSek,
          status: "pausiert",
          restMs: Math.max(0, (aktuell.endetAmMs ?? jetztMs) - jetztMs),
        };
      } else if (aktuell.status !== "pausiert") {
        return fehler("Der Timer läuft gerade nicht.", 409);
      }
    } else {
      neu = { dauerSek: dauerSek ?? aktuell.dauerSek, status: "bereit" };
    }

    if (neu !== aktuell) {
      if (!(await speichereMeta(code, { ...meta, timer: neu }))) {
        return fehler("Turnier nicht gefunden (oder nach 7 Tagen gelöscht).", 404);
      }
    }
    return NextResponse.json({ timer: neu, serverNowMs: jetztMs });
  });
}
