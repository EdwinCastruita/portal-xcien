"use client";

// Piezas compartidas del Portal de Clientes: encabezado, insignias, filtros,
// paginación, estados de carga/vacío/error y el hook `useLoad`.

import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import type { Tone } from "@/app/lib/cliente/format";

const TONE: Record<Tone, string> = {
  success: "bg-success/10 text-success border-success/25",
  warning: "bg-warning/10 text-warning border-warning/25",
  error: "bg-error/10 text-error border-error/25",
  info: "bg-info/10 text-info border-info/25",
  muted: "bg-base-content/5 text-base-content/60 border-base-content/10",
};

export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 font-bold text-[10px] uppercase tracking-[0.08em] ${TONE[tone]}`}
    >
      {children}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  back,
  actions,
}: {
  eyebrow: string;
  title: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="mb-3 inline-flex items-center gap-1 font-bold text-[12px] text-base-content/50 hover:text-primary"
          >
            <ChevronLeft className="size-4" /> {back.label}
          </Link>
        )}
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-1.5 break-words font-extrabold text-[26px] text-base-content tracking-tight md:text-[34px]">
          {title}
        </h1>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function FilterTabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      className="mb-5 inline-flex gap-1 rounded-2xl border border-base-content/10 bg-base-200/60 p-1"
      role="tablist"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-9 rounded-xl px-4 font-bold text-[12px] uppercase tracking-[0.08em] transition ${
            value === o.value
              ? "chip-selected"
              : "border border-transparent text-base-content/50 hover:text-base-content"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Pager({
  offset,
  limit,
  total,
  onChange,
}: {
  offset: number;
  limit: number;
  total: number;
  onChange: (offset: number) => void;
}) {
  if (total <= limit) return null;
  const from = offset + 1;
  const to = Math.min(offset + limit, total);
  return (
    <div className="mt-4 flex items-center justify-between text-[12px] text-base-content/60">
      <span className="tabular-nums">
        {from}–{to} de {total}
      </span>
      <div className="flex gap-1">
        <button
          type="button"
          aria-label="Anterior"
          disabled={offset === 0}
          onClick={() => onChange(Math.max(0, offset - limit))}
          className="flex size-9 items-center justify-center rounded-xl border border-base-content/10 hover:bg-base-content/5 disabled:opacity-30"
        >
          <ChevronLeft className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Siguiente"
          disabled={to >= total}
          onClick={() => onChange(offset + limit)}
          className="flex size-9 items-center justify-center rounded-xl border border-base-content/10 hover:bg-base-content/5 disabled:opacity-30"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

/** Carga, error o vacío; si no aplica ninguno, muestra `children`. */
export function LoadState({
  loading,
  error,
  empty,
  emptyText,
  onRetry,
  children,
}: {
  loading: boolean;
  error: string;
  empty?: boolean;
  emptyText?: string;
  onRetry?: () => void;
  children: ReactNode;
}) {
  if (error)
    return (
      <div className="rounded-2xl border border-error/20 bg-error/[0.06] px-5 py-8 text-center">
        <p className="text-error text-sm">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 font-bold text-[12px] text-primary hover:underline"
          >
            Reintentar
          </button>
        )}
      </div>
    );
  if (loading)
    return (
      <div className="flex justify-center py-14">
        <Loader2 className="size-6 animate-spin text-base-content/50" />
      </div>
    );
  if (empty)
    return (
      <p className="rounded-2xl border border-base-content/10 border-dashed py-12 text-center text-sm text-base-content/50">
        {emptyText ?? "Sin registros."}
      </p>
    );
  return <>{children}</>;
}

/** Tarjeta de lista: filas separadas por línea. */
export function ListCard({ children }: { children: ReactNode }) {
  return (
    <ul className="divide-y divide-base-content/10 overflow-hidden rounded-2xl border border-base-content/10 bg-base-200/60">
      {children}
    </ul>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <dt className="eyebrow text-[10px]">{label}</dt>
      <dd className="mt-1 break-words font-bold text-[14px] text-base-content">
        {children}
      </dd>
    </div>
  );
}

/**
 * Carga datos con `loader` cada vez que cambian `deps`; cancela la petición
 * anterior. Devuelve `{ data, loading, error, reload }`.
 */
export function useLoad<T>(
  loader: (signal: AbortSignal) => Promise<T>,
  deps: unknown[],
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((t) => t + 1), []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `deps` define cuándo recargar
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    loader(controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setData(res);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "No se pudo cargar.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [...deps, tick]);

  return { data, loading, error, reload };
}
