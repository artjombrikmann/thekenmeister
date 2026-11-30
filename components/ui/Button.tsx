import type { ButtonHTMLAttributes } from "react";

export type ButtonVariante = "primaer" | "sekundaer" | "gefahr";

const BASIS =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-klein px-5 font-display text-lg font-bold uppercase tracking-[0.06em] transition-transform active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0";

const VARIANTEN: Record<ButtonVariante, string> = {
  primaer: "border border-akzent bg-primaer text-leiste",
  sekundaer: "border-[1.5px] border-rahmen bg-leiste text-text hover:border-primaer",
  gefahr: "border border-rot-rahmen bg-live-flaeche text-rot",
};

/** Auch für `next/link` nutzbar: `<Link className={buttonKlassen("primaer")}>`. */
export function buttonKlassen(variante: ButtonVariante = "primaer", extra = ""): string {
  return `${BASIS} ${VARIANTEN[variante]} ${extra}`.trim();
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: ButtonVariante;
}

export function Button({ variante = "primaer", className = "", type = "button", ...rest }: Props) {
  return <button type={type} className={buttonKlassen(variante, className)} {...rest} />;
}
