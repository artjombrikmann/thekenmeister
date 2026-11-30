import Image from "next/image";
import Link from "next/link";

/** Kopfleiste mit Marke: "Thekenmeister, präsentiert von Rheinschleife Digital". */
export function Header() {
  return (
    <header className="border-b-2 border-primaer bg-leiste">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/brand/rheinschleife-icon.png" alt="Rheinschleife Digital" width={40} height={40} priority className="size-10 rounded-klein" />
          <span className="leading-none">
            <span className="block font-display text-2xl font-extrabold uppercase tracking-[0.04em]">Thekenmeister</span>
            <span className="mt-1 block text-xs text-gedaempft">präsentiert von Rheinschleife Digital</span>
          </span>
        </Link>
      </div>
    </header>
  );
}
