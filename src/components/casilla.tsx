"use client";

import { cn } from "@/lib/utils";

/**
 * Casilla obligatoria con su error debajo del texto. `onMarcar` avisa de cada cambio para que el
 * formulario quite el error en cuanto se marca (`erroresTrasCasilla`).
 */
export function Casilla({
  name,
  error,
  onMarcar,
  className,
  children,
}: {
  name: string;
  error?: string;
  onMarcar?: (marcada: boolean) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-3 text-sm text-tinta/80", className)}>
      <input
        type="checkbox"
        name={name}
        required
        onChange={onMarcar ? (e) => onMarcar(e.target.checked) : undefined}
        className="mt-0.5 size-5 shrink-0 rounded accent-[var(--chancla)]"
        aria-invalid={!!error}
      />
      <span>
        {children}
        {error && <span className="mt-1 block font-medium text-destructive">{error}</span>}
      </span>
    </label>
  );
}
