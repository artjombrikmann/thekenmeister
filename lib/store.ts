/**
 * Einzige Stelle, die Redis-Schlüssel und -Befehle kennt (Ausnahme: `redisClient()` für ratelimit.ts,
 * weil @upstash/ratelimit eine Client-Instanz braucht).
 *
 * Schlüssel pro Turnier, alle mit TTL 7 Tage, die bei jedem Schreibzugriff erneuert wird:
 *   t:<code>:meta  JSON  TurnierMeta
 *   t:<code>:b     Hash  Buchungs-ID -> "<teamId>:<stubbis>:<zeitMs>"
 *   t:<code>:v     Zähler, bei jeder Änderung erhöht (Version für ETag)
 *
 * Die Version liegt bewusst in einem eigenen Zähler statt in `meta`: Buchungen und Timer-Änderungen
 * können dann gleichzeitig laufen, ohne sich gegenseitig die `meta` zu überschreiben, und der GET
 * kann mit einem einzigen Befehl (`GET v`) mit 304 antworten.
 */
import { Redis } from "@upstash/redis";
import { CODE_ALPHABET } from "@/lib/schemas";
import type { TurnierMeta } from "@/types/turnier";

const TTL_SEK = 7 * 24 * 60 * 60;

/** Redis ist nicht konfiguriert (Umgebungsvariablen fehlen). */
export class KonfigurationsFehler extends Error {
  constructor() {
    super("Speicher ist nicht konfiguriert (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN fehlen).");
  }
}

let client: Redis | null = null;

export function redisClient(): Redis {
  if (client) return client;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new KonfigurationsFehler();
  client = new Redis({ url, token });
  return client;
}

const metaKey = (code: string) => `t:${code}:meta`;
const buchungenKey = (code: string) => `t:${code}:b`;
const versionKey = (code: string) => `t:${code}:v`;

function wuerfleCode(): string {
  const zeichen = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]);
  return `${zeichen.slice(0, 4).join("")}-${zeichen.slice(4).join("")}`;
}

/** Legt ein Turnier unter einem neuen, freien Code an. Bei Kollision wird neu gewürfelt. */
export async function legeTurnierAn(meta: TurnierMeta): Promise<string> {
  const redis = redisClient();
  for (let versuch = 0; versuch < 10; versuch++) {
    const code = wuerfleCode();
    const gesetzt = await redis.set(metaKey(code), meta, { nx: true, ex: TTL_SEK });
    if (gesetzt) {
      await redis.set(versionKey(code), 1, { ex: TTL_SEK });
      return code;
    }
  }
  throw new Error("Kein freier Turnier-Code gefunden.");
}

export async function ladeMeta(code: string): Promise<TurnierMeta | null> {
  return redisClient().get<TurnierMeta>(metaKey(code));
}

export async function ladeVersion(code: string): Promise<number | null> {
  const version = await redisClient().get<number>(versionKey(code));
  return version === null ? null : Number(version);
}

export interface Rohstand {
  meta: TurnierMeta;
  buchungen: Record<string, string>;
  version: number;
}

/** Meta, Buchungen und Version in einem Roundtrip. */
export async function ladeRohstand(code: string): Promise<Rohstand | null> {
  const pipeline = redisClient().pipeline();
  pipeline.get(metaKey(code));
  pipeline.hgetall(buchungenKey(code));
  pipeline.get(versionKey(code));
  const [meta, buchungen, version] = (await pipeline.exec()) as [TurnierMeta | null, Record<string, string> | null, number | null];
  if (!meta) return null;
  return { meta, buchungen: buchungen ?? {}, version: Number(version ?? 1) };
}

/** Erneuert die TTL aller Schlüssel und erhöht die Version. */
function erneuere(pipeline: ReturnType<Redis["pipeline"]>, code: string) {
  pipeline.expire(metaKey(code), TTL_SEK);
  pipeline.expire(buchungenKey(code), TTL_SEK);
  pipeline.incr(versionKey(code));
  pipeline.expire(versionKey(code), TTL_SEK);
}

/** Überschreibt die Meta (nur wenn das Turnier noch existiert). */
export async function speichereMeta(code: string, meta: TurnierMeta): Promise<boolean> {
  const redis = redisClient();
  const gesetzt = await redis.set(metaKey(code), meta, { xx: true, ex: TTL_SEK });
  if (!gesetzt) return false;
  const pipeline = redis.pipeline();
  erneuere(pipeline, code);
  await pipeline.exec();
  return true;
}

/**
 * Idempotent: `HSETNX` auf die Buchungs-ID, ein erneut gesendeter Eintrag aus der Offline-Queue zählt nicht doppelt.
 * Liefert `false`, wenn die Buchung schon existierte.
 */
export async function buche(code: string, id: string, teamId: string, stubbis: number, zeitMs: number): Promise<boolean> {
  const redis = redisClient();
  const neu = await redis.hsetnx(buchungenKey(code), id, `${teamId}:${stubbis}:${zeitMs}`);
  if (neu) {
    const pipeline = redis.pipeline();
    erneuere(pipeline, code);
    await pipeline.exec();
  }
  return neu === 1;
}

/** Storno = `HDEL`. Liefert `false`, wenn es die Buchung nicht (mehr) gab. */
export async function storniere(code: string, id: string): Promise<boolean> {
  const redis = redisClient();
  const entfernt = await redis.hdel(buchungenKey(code), id);
  if (entfernt) {
    const pipeline = redis.pipeline();
    erneuere(pipeline, code);
    await pipeline.exec();
  }
  return entfernt > 0;
}
