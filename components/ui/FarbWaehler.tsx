import { useId } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { FarbPruefung } from "@/lib/farben";

interface Props {
  label: string;
  wert: string;
  onChange: (farbe: string) => void;
  pruefung: FarbPruefung;
}

/** Farbwähler mit Live-Kontrastprüfung. Zu dunkle Farben werden beim Anlegen automatisch aufgehellt. */
export function FarbWaehler({ label, wert, onChange, pruefung }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-display text-sm font-semibold uppercase tracking-[0.08em] text-sekundaer">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="color"
          value={wert}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-12 w-16 cursor-pointer rounded-klein border-[1.5px] border-rahmen bg-leiste p-1"
        />
        <span className="font-display text-lg font-bold tracking-wider text-text">{wert.toUpperCase()}</span>
      </div>
      <p className={`mt-1.5 flex items-start gap-1.5 text-sm ${pruefung.ok ? "text-erfolg" : "text-rot"}`}>
        {pruefung.ok ? <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" /> : <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />}
        <span>
          Kontrast {pruefung.gegenGrund.toFixed(1)}:1.{" "}
          {pruefung.ok ? "Gut lesbar." : `${pruefung.hinweis} Wird beim Anlegen automatisch aufgehellt.`}
        </span>
      </p>
    </div>
  );
}
