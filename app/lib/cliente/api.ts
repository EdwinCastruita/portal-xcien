// Cliente del API del Portal de Clientes (`/api/portal/cliente/*`).
// Usa el mismo `apiFetch` del portal (sesión `_sid`, sin preflight) y
// desenvuelve `{ success, data }`.

import { apiFetch, getCookie, SESSION_COOKIE } from "../api";
import type {
  Invoice,
  InvoiceDetail,
  Page,
  Payment,
  ReportType,
  Service,
  ServiceDetail,
  Summary,
  Ticket,
  TicketDetail,
} from "./types";

const BASE = "/cliente";

export type Query = Record<string, string | number | undefined | null>;

function withQuery(path: string, query?: Query) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query ?? {}))
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

async function get<T>(path: string, query?: Query, signal?: AbortSignal) {
  const res = await apiFetch<{ data: T }>(withQuery(`${BASE}${path}`, query), {
    signal,
  });
  return res.data;
}

export const clienteApi = {
  summary: (signal?: AbortSignal) =>
    get<Summary>("/resumen", undefined, signal),
  invoices: (query: Query, signal?: AbortSignal) =>
    get<Page<Invoice>>("/facturas", query, signal),
  invoice: (id: number, signal?: AbortSignal) =>
    get<InvoiceDetail>(`/facturas/${id}`, undefined, signal),
  payments: (query: Query, signal?: AbortSignal) =>
    get<Page<Payment>>("/pagos", query, signal),
  services: (query: Query, signal?: AbortSignal) =>
    get<Page<Service>>("/servicios", query, signal),
  service: (id: number, signal?: AbortSignal) =>
    get<ServiceDetail>(`/servicios/${id}`, undefined, signal),
  reportTypes: (serviceId: number, signal?: AbortSignal) =>
    get<ReportType[]>(`/servicios/${serviceId}/reportes`, undefined, signal),
  tickets: (query: Query, signal?: AbortSignal) =>
    get<Page<Ticket>>("/tickets", query, signal),
  ticket: (id: number, signal?: AbortSignal) =>
    get<TicketDetail>(`/tickets/${id}`, undefined, signal),
  createTicket: async (body: {
    service_id: number;
    description: string;
    report_id?: number | null;
  }) => {
    const res = await apiFetch<{ data: Ticket }>(`${BASE}/tickets/crear`, {
      method: "POST",
      body,
    });
    return res.data;
  },
};

/** URL de descarga (PDF/XML) con la sesión en `_sid`, para un `<a href>`. */
export function invoiceFileUrl(id: number, kind: "pdf" | "xml") {
  const url = new URL(
    `/api/portal${BASE}/facturas/${id}/${kind}`,
    window.location.origin,
  );
  const sid = getCookie(SESSION_COOKIE);
  if (sid) url.searchParams.set("_sid", sid);
  return url.toString();
}
