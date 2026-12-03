"use client";

import { Headset } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { TicketRow } from "@/app/components/cliente/TicketRow";
import {
  Badge,
  Field,
  LoadState,
  PageHeader,
  useLoad,
} from "@/app/components/cliente/ui";
import { clienteApi } from "@/app/lib/cliente/api";
import {
  formatDateTime,
  formatSpeed,
  SERVICE_STATE,
} from "@/app/lib/cliente/format";

export default function ServicioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number(use(params).id);
  const {
    data: s,
    loading,
    error,
    reload,
  } = useLoad((signal) => clienteApi.service(id, signal), [id]);
  const canReport = s && s.state !== "cancel";

  return (
    <section className="mx-auto w-full max-w-4xl pb-6">
      <PageHeader
        eyebrow="Servicio"
        title={s?.name ?? "Servicio"}
        back={{ href: "/cliente/servicios", label: "Mis servicios" }}
        actions={
          canReport && (
            <Link
              href={`/cliente/tickets/nuevo?servicio=${s.id}`}
              className="btn-brand inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[12px] tracking-[0.08em]"
            >
              <Headset className="size-4" /> Reportar falla
            </Link>
          )
        }
      />
      <LoadState loading={loading} error={error} onRetry={reload}>
        {s && (
          <div className="space-y-5 animate-slide-in-up">
            <div className="rounded-2xl border border-base-content/10 bg-base-200/60 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={SERVICE_STATE[s.state].tone}>
                  {SERVICE_STATE[s.state].label}
                </Badge>
                <span className="font-bold text-[14px] text-base-content/80">
                  {s.product || s.description}
                </span>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
                <Field label="Velocidad (bajada / subida)">
                  {formatSpeed(s.download_speed, s.upload_speed) ?? "—"}
                </Field>
                <Field label="Inicio">{formatDateTime(s.start_date)}</Field>
                {s.state !== "active" && (
                  <Field label="Suspendido / cancelado">
                    {formatDateTime(s.suspended_date)}
                  </Field>
                )}
                <Field label="Descripción">{s.description || "—"}</Field>
                {s.technical_contact && (
                  <Field label="Contacto técnico">
                    {s.technical_contact.name}
                    {s.technical_contact.email && (
                      <span className="block font-normal text-[12px] text-base-content/60">
                        {s.technical_contact.email}
                      </span>
                    )}
                  </Field>
                )}
              </dl>
            </div>

            {s.site && (
              <div className="rounded-2xl border border-base-content/10 bg-base-200/60 p-5">
                <p className="eyebrow text-[10px]">Sitio</p>
                <p className="mt-1 font-bold text-[15px]">{s.site.name}</p>
                <p className="mt-1 text-[13px] text-base-content/70">
                  {[
                    s.site.street,
                    s.site.colony,
                    s.site.city,
                    s.site.state,
                    s.site.zip && `C.P. ${s.site.zip}`,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {s.latitude && s.longitude ? (
                  <a
                    href={`https://www.google.com/maps?q=${s.latitude},${s.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block font-bold text-[12px] text-primary hover:underline"
                  >
                    Ver en el mapa
                  </a>
                ) : null}
              </div>
            )}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-bold text-[13px]">Tickets recientes</h2>
                <Link
                  href="/cliente/tickets"
                  className="font-bold text-[12px] text-primary hover:underline"
                >
                  Ver todos
                </Link>
              </div>
              {s.recent_tickets.length === 0 ? (
                <p className="rounded-2xl border border-base-content/10 border-dashed py-6 text-center text-[13px] text-base-content/50">
                  Sin tickets para este servicio.
                </p>
              ) : (
                <ul className="divide-y divide-base-content/10 overflow-hidden rounded-2xl border border-base-content/10 bg-base-200/60">
                  {s.recent_tickets.map((t) => (
                    <TicketRow key={t.id} ticket={t} />
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </LoadState>
    </section>
  );
}
