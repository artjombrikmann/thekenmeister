import { forwardRef, useId, type InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  fehler?: string;
  hinweis?: string;
}

/** Beschriftetes Eingabefeld, 16 px Schrift (verhindert Zoom auf iOS). */
export const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { label, fehler, hinweis, className = "", id, ...rest },
  ref,
) {
  const autoId = useId();
  const feldId = id ?? autoId;
  const beschreibung = fehler ? `${feldId}-fehler` : hinweis ? `${feldId}-hinweis` : undefined;

  return (
    <div className={className}>
      <label htmlFor={feldId} className="mb-1.5 block font-display text-sm font-semibold uppercase tracking-[0.08em] text-sekundaer">
        {label}
      </label>
      <input
        ref={ref}
        id={feldId}
        aria-invalid={fehler ? true : undefined}
        aria-describedby={beschreibung}
        className="min-h-12 w-full rounded-klein border-[1.5px] border-rahmen bg-leiste px-3 text-base text-text placeholder:text-gedaempft focus:border-primaer"
        {...rest}
      />
      {fehler ? (
        <p id={`${feldId}-fehler`} className="mt-1 text-sm text-rot">
          {fehler}
        </p>
      ) : hinweis ? (
        <p id={`${feldId}-hinweis`} className="mt-1 text-sm text-gedaempft">
          {hinweis}
        </p>
      ) : null}
    </div>
  );
});
