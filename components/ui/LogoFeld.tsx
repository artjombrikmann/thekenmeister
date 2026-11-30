"use client";

import { useId, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { logoVerkleinern } from "@/lib/logo";

interface Props {
  label: string;
  /** Wird für den Alt-Text der Vorschau genutzt. */
  altText: string;
  wert: string | undefined;
  onChange: (dataUrl: string | undefined) => void;
}

/** Logo-Auswahl mit Vorschau. Das Bild wird im Browser verkleinert und als WebP übernommen. */
export function LogoFeld({ label, altText, wert, onChange }: Props) {
  const id = useId();
  const [fehler, setFehler] = useState<string>();
  const [laedt, setLaedt] = useState(false);

  async function waehlen(datei: File | undefined) {
    if (!datei) return;
    setFehler(undefined);
    setLaedt(true);
    try {
      onChange(await logoVerkleinern(datei));
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "Das Logo konnte nicht verarbeitet werden.");
    } finally {
      setLaedt(false);
    }
  }

  return (
    <div>
      <span className="mb-1.5 block font-display text-sm font-semibold uppercase tracking-[0.08em] text-sekundaer">{label}</span>
      <div className="flex items-center gap-3">
        <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-klein border border-dashed border-rahmen-chip bg-tief">
          {wert ? (
            // eslint-disable-next-line @next/next/no-img-element -- Data-URL, next/image bringt hier nichts
            <img src={wert} alt={altText} className="max-h-full max-w-full object-contain" />
          ) : (
            <ImagePlus aria-hidden className="size-6 text-gedaempft" />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={id}
            className="inline-flex min-h-10 cursor-pointer items-center rounded-klein border-[1.5px] border-rahmen bg-leiste px-3 font-display text-sm font-bold uppercase tracking-[0.06em] hover:border-primaer focus-within:outline-2"
          >
            {laedt ? "Wird verkleinert …" : wert ? "Anderes Bild" : "Bild wählen"}
          </label>
          <input
            id={id}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            onChange={(e) => {
              void waehlen(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {wert ? (
            <button
              type="button"
              onClick={() => onChange(undefined)}
              className="inline-flex min-h-10 items-center gap-1 rounded-klein px-2 text-sm text-gedaempft hover:text-text"
            >
              <X aria-hidden className="size-4" /> Entfernen
            </button>
          ) : null}
        </div>
      </div>
      {fehler ? <p className="mt-1 text-sm text-rot">{fehler}</p> : null}
    </div>
  );
}
