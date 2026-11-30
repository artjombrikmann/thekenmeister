import type { TimerZustand } from "@/types/turnier";

/** Ein laufender Timer, dessen Ende erreicht ist, gilt als beendet (wird nicht gespeichert, nur abgeleitet). */
export function effektiverTimer(timer: TimerZustand, jetztMs: number): TimerZustand {
  if (timer.status === "laeuft" && timer.endetAmMs !== undefined && timer.endetAmMs <= jetztMs) {
    return { dauerSek: timer.dauerSek, status: "beendet", endetAmMs: timer.endetAmMs, restMs: 0 };
  }
  return timer;
}

/** Restzeit in ms. Clients übergeben die um den Uhrenversatz korrigierte Serverzeit. */
export function restzeitMs(timer: TimerZustand, serverJetztMs: number): number {
  switch (timer.status) {
    case "bereit":
      return timer.dauerSek * 1000;
    case "pausiert":
      return timer.restMs ?? 0;
    case "beendet":
      return 0;
    case "laeuft":
      return Math.max(0, (timer.endetAmMs ?? 0) - serverJetztMs);
  }
}
