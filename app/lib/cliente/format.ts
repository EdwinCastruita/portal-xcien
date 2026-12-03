// Formato de importes, fechas y estados del Portal de Clientes.

import type { Currency, Invoice, ServiceState } from "./types";

const LOCALE = "es-MX";

export function formatMoney(amount: number, currency?: Currency) {
  const value = new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
  const sign = amount < 0 ? "-" : "";
  if (!currency) return `${sign}$${value}`;
  return currency.position === "after"
    ? `${sign}${value} ${currency.symbol}`
    : `${sign}${currency.symbol}${value} ${currency.name}`;
}

/** "2026-12-01" -> "1 dic 2026" (sin desfase de zona horaria). */
export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

/** ISO UTC -> "1 dic 2026, 14:05" en la zona del navegador. */
export function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

export type Tone = "success" | "warning" | "error" | "info" | "muted";

export function invoiceStatus(inv: Invoice): { label: string; tone: Tone } {
  if (inv.type === "refund") return { label: "Nota de crédito", tone: "info" };
  switch (inv.payment_state) {
    case "paid":
    case "reversed":
      return { label: "Pagada", tone: "success" };
    case "in_payment":
      return { label: "Pago en proceso", tone: "info" };
    case "partial":
      return inv.overdue
        ? { label: "Vencida · pago parcial", tone: "error" }
        : { label: "Pago parcial", tone: "warning" };
    default:
      return inv.overdue
        ? { label: "Vencida", tone: "error" }
        : { label: "Por pagar", tone: "warning" };
  }
}

export const SERVICE_STATE: Record<
  ServiceState,
  { label: string; tone: Tone }
> = {
  active: { label: "Activo", tone: "success" },
  suspended: { label: "Suspendido", tone: "warning" },
  cancel: { label: "Cancelado", tone: "muted" },
};

export function formatSpeed(down: number, up: number) {
  if (!down && !up) return null;
  return `${down || 0} / ${up || 0} Mbps`;
}
