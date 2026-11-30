"use client";

import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FarbWaehler } from "@/components/ui/FarbWaehler";
import { Input } from "@/components/ui/Input";
import { LogoFeld } from "@/components/ui/LogoFeld";
import { Ergebnis } from "@/components/neu/Ergebnis";
import { kontrast, pruefeAkzent, pruefePrimaer } from "@/lib/farben";
import { MAX_SPONSOREN, MAX_TEAMS, turnierAnlegenSchema, type TurnierAnlegen } from "@/lib/schemas";

const DAUER_VORGABEN = [30, 45, 60, 90];

const STANDARD: TurnierAnlegen = {
  name: "",
  vereinsname: "",
  dauerMin: 60,
  kastenGroesse: 24,
  farbePrimaer: "#1AA3E8",
  farbeAkzent: "#2DD4A7",
  teams: [{ name: "" }, { name: "" }],
  sponsoren: [],
};

function Abschnitt({ titel, nummer, children }: { titel: string; nummer: number; children: React.ReactNode }) {
  return (
    <fieldset className="mt-8 rounded-karte border border-rahmen bg-karte p-5 sm:p-6">
      <legend className="px-2 font-display text-sm font-semibold uppercase tracking-[0.1em] text-primaer">
        {nummer}. {titel}
      </legend>
      <div className="space-y-5">{children}</div>
    </fieldset>
  );
}

export function TurnierFormular() {
  const [serverFehler, setServerFehler] = useState<string>();
  const [ergebnis, setErgebnis] = useState<{ code: string; pin: string }>();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TurnierAnlegen>({ resolver: zodResolver(turnierAnlegenSchema), defaultValues: STANDARD });

  const teams = useFieldArray({ control, name: "teams" });
  const sponsoren = useFieldArray({ control, name: "sponsoren" });

  const primaer = useWatch({ control, name: "farbePrimaer" });
  const akzent = useWatch({ control, name: "farbeAkzent" });
  const dauerMin = useWatch({ control, name: "dauerMin" });
  const sponsorDaten = useWatch({ control, name: "sponsoren" });

  async function absenden(daten: TurnierAnlegen) {
    setServerFehler(undefined);
    try {
      const antwort = await fetch("/api/turnier", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(daten),
      });
      const json: unknown = await antwort.json().catch(() => null);
      if (!antwort.ok) {
        const meldung = json && typeof json === "object" && "fehler" in json ? String(json.fehler) : "Das Turnier konnte nicht angelegt werden.";
        setServerFehler(meldung);
        return;
      }
      const { code, pin } = json as { code: string; pin: string };
      setErgebnis({ code, pin });
      window.scrollTo({ top: 0 });
    } catch {
      setServerFehler("Keine Verbindung zum Server. Bitte Internetverbindung prüfen und erneut versuchen.");
    }
  }

  if (ergebnis) return <Ergebnis code={ergebnis.code} pin={ergebnis.pin} />;

  return (
    <>
      <h1 className="font-display text-4xl font-extrabold uppercase tracking-[0.02em] sm:text-5xl">Neues Turnier</h1>
      <p className="mt-2 text-sekundaer">Dauert eine Minute. Danach bekommst du Code und PIN.</p>
    <form onSubmit={handleSubmit(absenden)} noValidate>
      <Abschnitt nummer={1} titel="Turnier">
        <Input label="Turniername" placeholder="z. B. Alte-Herren-Turnier 2026" fehler={errors.name?.message} {...register("name")} />
        <Input label="Vereinsname" placeholder="z. B. SV Rheinblick" fehler={errors.vereinsname?.message} {...register("vereinsname")} />

        <div>
          <Input
            label="Timer-Dauer in Minuten"
            type="number"
            inputMode="numeric"
            fehler={errors.dauerMin?.message}
            {...register("dauerMin", { valueAsNumber: true })}
          />
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Voreinstellungen Timer-Dauer">
            {DAUER_VORGABEN.map((min) => (
              <button
                key={min}
                type="button"
                aria-pressed={dauerMin === min}
                onClick={() => setValue("dauerMin", min, { shouldValidate: true })}
                className={`min-h-10 rounded-klein border-[1.5px] px-4 font-display text-base font-bold uppercase tracking-[0.06em] ${
                  dauerMin === min ? "border-akzent bg-primaer text-leiste" : "border-rahmen bg-leiste hover:border-primaer"
                }`}
              >
                {min} min
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Kastengröße"
          type="number"
          inputMode="numeric"
          hinweis="So viele Stubbis zählt 1 Kasten."
          fehler={errors.kastenGroesse?.message}
          {...register("kastenGroesse", { valueAsNumber: true })}
        />
      </Abschnitt>

      <Abschnitt nummer={2} titel="Teams">
        <p className="text-sm text-gedaempft">
          2 bis {MAX_TEAMS} Mannschaften. Gezählt wird in Stubbis, alkoholfreie zählen genauso.
        </p>
        <ul className="space-y-3">
          {teams.fields.map((feld, i) => (
            <li key={feld.id} className="flex items-end gap-2">
              <Input
                className="flex-1"
                label={`Team ${i + 1}`}
                placeholder="Mannschaftsname"
                fehler={errors.teams?.[i]?.name?.message}
                {...register(`teams.${i}.name`)}
              />
              <Button
                variante="sekundaer"
                aria-label={`Team ${i + 1} entfernen`}
                disabled={teams.fields.length <= 2}
                onClick={() => teams.remove(i)}
                className="px-3"
              >
                <Trash2 aria-hidden className="size-5" />
              </Button>
            </li>
          ))}
        </ul>
        {errors.teams?.root?.message ?? errors.teams?.message ? (
          <p className="text-sm text-rot">{errors.teams?.root?.message ?? errors.teams?.message}</p>
        ) : null}
        <Button variante="sekundaer" disabled={teams.fields.length >= MAX_TEAMS} onClick={() => teams.append({ name: "" })}>
          <Plus aria-hidden className="size-5" /> Team hinzufügen
        </Button>
      </Abschnitt>

      <Abschnitt nummer={3} titel="Branding">
        <Controller
          control={control}
          name="logo"
          render={({ field }) => (
            <LogoFeld label="Vereinslogo (optional)" altText="Vereinslogo" wert={field.value} onChange={field.onChange} />
          )}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <FarbWaehler label="Primärfarbe" wert={primaer} onChange={(f) => setValue("farbePrimaer", f)} pruefung={pruefePrimaer(primaer)} />
          <FarbWaehler label="Akzentfarbe" wert={akzent} onChange={(f) => setValue("farbeAkzent", f)} pruefung={pruefeAkzent(akzent)} />
        </div>
        <div aria-hidden className="rounded-karte border border-rahmen bg-tief p-4">
          <p className="mb-3 font-display text-xs font-semibold uppercase tracking-[0.1em] text-gedaempft">Vorschau</p>
          <div className="space-y-2">
            <div className="h-5 w-full rounded-klein" style={{ backgroundColor: akzent }} />
            <div className="h-5 w-2/3 rounded-klein bg-platz2" />
            <div className="flex items-center gap-3">
              <span
                className="rounded-klein border px-3 py-1 font-display text-sm font-bold uppercase tracking-[0.06em]"
                style={{ backgroundColor: primaer, borderColor: akzent, color: "#0F172A" }}
              >
                Button
              </span>
              <span className="text-xs text-gedaempft">Text auf Primärfarbe {kontrast(primaer, "#0F172A").toFixed(1)}:1</span>
            </div>
          </div>
        </div>
        <p className="text-sm text-gedaempft">Ohne Änderung gilt die Rheinschleife-Palette.</p>
      </Abschnitt>

      <Abschnitt nummer={4} titel="Sponsor (optional)">
        <p className="text-sm text-gedaempft">Wird auf Anzeige und Siegeransicht gezeigt. Bis zu {MAX_SPONSOREN} Sponsoren.</p>
        <ul className="space-y-5">
          {sponsoren.fields.map((feld, i) => (
            <li key={feld.id} className="space-y-4 rounded-karte border border-rahmen-chip bg-leiste p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold uppercase tracking-[0.04em]">Sponsor {i + 1}</h3>
                <Button variante="sekundaer" aria-label={`Sponsor ${i + 1} entfernen`} onClick={() => sponsoren.remove(i)} className="min-h-10 px-3">
                  <Trash2 aria-hidden className="size-5" />
                </Button>
              </div>
              <Input label="Name" fehler={errors.sponsoren?.[i]?.name?.message} {...register(`sponsoren.${i}.name`)} />
              <Input label="Claim (optional)" placeholder="z. B. Dein Getränkemarkt am Rhein" fehler={errors.sponsoren?.[i]?.claim?.message} {...register(`sponsoren.${i}.claim`)} />
              <Input label="Aktions-Chip (optional)" placeholder="z. B. 2 für 1" fehler={errors.sponsoren?.[i]?.aktion?.message} {...register(`sponsoren.${i}.aktion`)} />
              <Controller
                control={control}
                name={`sponsoren.${i}.logo`}
                render={({ field }) => (
                  <LogoFeld
                    label="Logo (optional)"
                    altText={sponsorDaten[i]?.name || `Sponsor ${i + 1}`}
                    wert={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </li>
          ))}
        </ul>
        {sponsoren.fields.length === 0 ? (
          <div className="rounded-karte border border-dashed border-rahmen-chip p-4 text-sm text-gedaempft">Noch kein Sponsor eingetragen.</div>
        ) : null}
        <Button
          variante="sekundaer"
          disabled={sponsoren.fields.length >= MAX_SPONSOREN}
          onClick={() => sponsoren.append({ name: "", claim: "", aktion: "" })}
        >
          <Plus aria-hidden className="size-5" /> Sponsor hinzufügen
        </Button>
      </Abschnitt>

      {serverFehler ? (
        <p role="alert" className="mt-6 rounded-klein border border-rot-rahmen bg-live-flaeche p-3 text-rot">
          {serverFehler}
        </p>
      ) : null}

      <Button type="submit" disabled={isSubmitting} className="mt-8 min-h-14 w-full text-xl sm:w-auto sm:px-10">
        {isSubmitting ? "Wird angelegt …" : "Turnier anlegen"}
      </Button>
    </form>
    </>
  );
}
