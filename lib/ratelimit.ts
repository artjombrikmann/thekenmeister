import { Ratelimit } from "@upstash/ratelimit";
import { redisClient } from "@/lib/store";

let anlegen: Ratelimit | null = null;
let pinVersuche: Ratelimit | null = null;

function anlegenLimiter(): Ratelimit {
  anlegen ??= new Ratelimit({
    redis: redisClient(),
    limiter: Ratelimit.slidingWindow(5, "1 h"),
    prefix: "rl:neu",
  });
  return anlegen;
}

function pinLimiter(): Ratelimit {
  pinVersuche ??= new Ratelimit({
    redis: redisClient(),
    limiter: Ratelimit.slidingWindow(10, "10 m"),
    prefix: "rl:pin",
  });
  return pinVersuche;
}

/** Höchstens 5 neue Turniere pro Stunde und IP. */
export async function darfAnlegen(ip: string): Promise<boolean> {
  return (await anlegenLimiter().limit(ip)).success;
}

/** Ist diese IP für dieses Turnier nach zu vielen falschen PINs gesperrt? Verbraucht keinen Versuch. */
export async function istPinGesperrt(ip: string, code: string): Promise<boolean> {
  return (await pinLimiter().getRemaining(`${ip}:${code}`)).remaining <= 0;
}

/** Zählt einen falschen Versuch (10 pro 10 Minuten und IP und Turnier). */
export async function zaehleFalschePin(ip: string, code: string): Promise<void> {
  await pinLimiter().limit(`${ip}:${code}`);
}
