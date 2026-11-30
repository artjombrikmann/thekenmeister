"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { AlertTriangle, Monitor, Smartphone } from "lucide-react";
import { buttonKlassen } from "@/components/ui/Button";

/** Ergebnisseite nach dem Anlegen: Code, PIN (nur jetzt sichtbar), Links und QR-Code für das Handy. */
export function Ergebnis({ code, pin }: { code: string; pin: string }) {
  const [qr, setQr] = useState<string>();

  useEffect(() => {
    // QR wird lokal im Browser erzeugt, kein Drittanbieter.
    const url = `${window.location.origin}/eingabe/${code}`;
    void QRCode.toDataURL(url, { margin: 1, width: 240, color: { dark: "#0F172A", light: "#F8FAFC" } }).then(setQr);
  }, [code]);

  return (
    <section aria-labelledby="ergebnis-titel">
      <h1 id="ergebnis-titel" className="font-display text-4xl font-extrabold uppercase tracking-[0.02em] sm:text-5xl">
        Turnier angelegt
      </h1>

      <div role="alert" className="mt-4 flex items-start gap-3 rounded-klein border border-rot-rahmen bg-live-flaeche p-4 text-rot">
        <AlertTriangle aria-hidden className="mt-0.5 size-5 shrink-0" />
        <p>
          <strong>PIN jetzt notieren.</strong> Sie wird aus Sicherheitsgründen nicht erneut angezeigt.
        </p>
      </div>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-karte border border-rahmen bg-karte p-5">
          <dt className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-gedaempft">Turnier-Code</dt>
          <dd className="mt-1 rounded-klein bg-tief px-3 py-2 font-display text-5xl font-extrabold tracking-[0.06em] text-akzent">{code}</dd>
        </div>
        <div className="rounded-karte border border-rahmen bg-karte p-5">
          <dt className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-gedaempft">PIN für die Eingabe</dt>
          <dd className="mt-1 rounded-klein bg-tief px-3 py-2 font-display text-5xl font-extrabold tracking-[0.3em] text-text">{pin}</dd>
        </div>
      </dl>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href={`/eingabe/${code}`} className={buttonKlassen("primaer", "min-h-14 text-xl")}>
          <Smartphone aria-hidden className="size-6" /> Eingabe öffnen
        </Link>
        <Link href={`/anzeige/${code}`} className={buttonKlassen("sekundaer", "min-h-14 text-xl")}>
          <Monitor aria-hidden className="size-6" /> Anzeige öffnen
        </Link>
      </div>

      <div className="mt-6 flex flex-col items-center gap-4 rounded-karte border border-rahmen bg-karte p-5 sm:flex-row">
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element -- lokal erzeugte Data-URL
          <img src={qr} alt={`QR-Code zur Eingabe von Turnier ${code}`} width={160} height={160} className="rounded-klein" />
        ) : (
          <div aria-hidden className="size-40 rounded-klein bg-tief" />
        )}
        <p className="text-sekundaer">
          Mit dem Handy scannen, um die Eingabe zu öffnen. Die PIN wird beim ersten Öffnen abgefragt. Das Turnier wird nach 7 Tagen automatisch
          gelöscht.
        </p>
      </div>
    </section>
  );
}
