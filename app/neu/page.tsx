import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { TurnierFormular } from "@/components/neu/TurnierFormular";

export const metadata: Metadata = {
  title: "Neues Turnier",
  description: "Turnier für den Thekenmeister anlegen: Mannschaften, Timer, Farben und Sponsoren in einem Formular.",
};

export default function NeuesTurnier() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 pt-10">
        <TurnierFormular />
      </main>
      <Footer />
    </>
  );
}
