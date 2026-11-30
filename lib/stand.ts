import { effektiverTimer } from "@/lib/timer";
import type { BuchungEintrag, Stand } from "@/types/turnier";
import type { Rohstand } from "@/lib/store";

function parseBuchung(id: string, wert: string): BuchungEintrag | null {
  const [teamId, stubbis, zeit] = wert.split(":");
  const anzahl = Number(stubbis);
  const zeitMs = Number(zeit);
  if (!teamId || !Number.isFinite(anzahl) || !Number.isFinite(zeitMs)) return null;
  return { id, teamId, stubbis: anzahl, zeitMs };
}

/** Baut die öffentliche Stand-Antwort. Teamstände werden beim Lesen aus den Buchungen summiert. */
export function baueStand(code: string, roh: Rohstand, jetztMs: number): Stand {
  const { meta, buchungen, version } = roh;
  const eintraege = Object.entries(buchungen)
    .map(([id, wert]) => parseBuchung(id, wert))
    .filter((b): b is BuchungEintrag => b !== null);

  const summen = new Map<string, number>();
  for (const b of eintraege) summen.set(b.teamId, (summen.get(b.teamId) ?? 0) + b.stubbis);

  const teams = meta.teams.map((t) => ({ ...t, stubbis: summen.get(t.id) ?? 0 }));

  return {
    code,
    name: meta.name,
    vereinsname: meta.vereinsname,
    kastenGroesse: meta.kastenGroesse,
    farbePrimaer: meta.farbePrimaer,
    farbeAkzent: meta.farbeAkzent,
    logo: meta.logo,
    sponsoren: meta.sponsoren,
    teams,
    gesamt: teams.reduce((summe, t) => summe + t.stubbis, 0),
    timer: effektiverTimer(meta.timer, jetztMs),
    letzteBuchungen: eintraege.sort((a, b) => b.zeitMs - a.zeitMs).slice(0, 10),
    version,
    serverNowMs: jetztMs,
  };
}
