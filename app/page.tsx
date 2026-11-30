import Link from "next/link";
import { Monitor, Smartphone, Trophy } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { buttonKlassen } from "@/components/ui/Button";

const SCHRITTE = [
  {
    icon: Trophy,
    titel: "Turnier anlegen",
    text: "Name, Mannschaften und Timer festlegen. Du bekommst einen Code und eine PIN.",
  },
  {
    icon: Smartphone,
    titel: "An der Theke zählen",
    text: "Ein Erfasser tippt pro Mannschaft +1 Stubbi oder +1 Kasten. Ein Tipp, eine Buchung.",
  },
  {
    icon: Monitor,
    titel: "Live auf dem Beamer",
    text: "Das Ranking aktualisiert sich von selbst. Wenn die Zeit um ist, kommt die Siegeransicht.",
  },
];

export default function Startseite() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 pt-12">
        <section className="max-w-2xl">
          <h1 className="font-display text-5xl font-extrabold uppercase leading-none tracking-[0.02em] sm:text-7xl">
            Wer zapft die meisten Stubbis?
          </h1>
          <p className="mt-5 text-lg text-sekundaer">
            Das Spaß-Tool für Vereinsturniere: Die Theke zählt, der Beamer zeigt das Live-Ranking. Alkoholfreie Stubbis zählen genauso.
            Ohne Anmeldung, ohne Cookies.
          </p>
          <Link href="/neu" className={buttonKlassen("primaer", "mt-8 min-h-14 px-8 text-xl")}>
            Neues Turnier
          </Link>
        </section>

        <section aria-labelledby="so-gehts" className="mt-16">
          <h2 id="so-gehts" className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-primaer">
            So geht&apos;s
          </h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-3">
            {SCHRITTE.map(({ icon: Icon, titel, text }, i) => (
              <li key={titel} className="rounded-karte border border-rahmen bg-karte p-5">
                <div className="flex items-center gap-3">
                  <Icon aria-hidden className="size-6 text-akzent" />
                  <span className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-gedaempft">Schritt {i + 1}</span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-[0.02em]">{titel}</h3>
                <p className="mt-2 text-sekundaer">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <Footer />
    </>
  );
}
