export type TimerStatus = "bereit" | "laeuft" | "pausiert" | "beendet";

/**
 * Der Timer speichert nie einen herunterlaufenden Zähler:
 * - läuft: `endetAmMs` (Serverzeit) ist maßgeblich
 * - pausiert: `restMs` ist maßgeblich
 */
export interface TimerZustand {
  dauerSek: number;
  status: TimerStatus;
  endetAmMs?: number;
  restMs?: number;
}

export interface Team {
  id: string;
  name: string;
}

export interface Sponsor {
  name: string;
  claim?: string;
  aktion?: string;
  logo?: string;
}

/** So liegt `t:<code>:meta` in Redis. */
export interface TurnierMeta {
  name: string;
  vereinsname: string;
  kastenGroesse: number;
  farbePrimaer: string;
  farbeAkzent: string;
  logo?: string;
  teams: Team[];
  pinHash: string;
  pinSalt: string;
  timer: TimerZustand;
  sponsoren: Sponsor[];
  erstelltAmMs: number;
}

export interface BuchungEintrag {
  id: string;
  teamId: string;
  stubbis: number;
  zeitMs: number;
}

/** Öffentliche Stand-Antwort (`GET /api/turnier/[code]`), ohne pinHash. */
export interface Stand {
  code: string;
  name: string;
  vereinsname: string;
  kastenGroesse: number;
  farbePrimaer: string;
  farbeAkzent: string;
  logo?: string;
  sponsoren: Sponsor[];
  teams: Array<Team & { stubbis: number }>;
  gesamt: number;
  timer: TimerZustand;
  letzteBuchungen: BuchungEintrag[];
  version: number;
  serverNowMs: number;
}
