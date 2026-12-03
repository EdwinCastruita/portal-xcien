"use client";

import Link from "next/link";
import { use } from "react";
import {
  Badge,
  Field,
  LoadState,
  PageHeader,
  useLoad,
} from "@/app/components/cliente/ui";
import { clienteApi } from "@/app/lib/cliente/api";
import { formatDateTime } from "@/app/lib/cliente/format";

export default function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number(use(params).id);
  const {
    data: t,
    loading,
    error,
    reload,
  } = useLoad((signal) => clienteApi.ticket(id, signal), [id]);

  return (
    <section className="mx-auto w-full max-w-3xl pb-6">
      <PageHeader
        eyebrow={t ? `Ticket #${t.ref}` : "Ticket"}
        title={t ? t.report || t.name : "Ticket"}
        back={{ href: "/cliente/tickets", label: "Mis tickets" }}
      />
      <LoadState loading={loading} error={error} onRetry={reload}>
        {t && (
          <div className="space-y-5 animate-slide-in-up">
            <div className="rounded-2xl border border-base-content/10 bg-base-200/60 p-5">
              <Badge tone={t.closed ? "muted" : "info"}>
                {t.stage || (t.closed ? "Cerrado" : "Abierto")}
              </Badge>
              <dl className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
                <Field label="Creado">{formatDateTime(t.create_date)}</Field>
                {t.closed && (
                  <Field label="Cerrado">{formatDateTime(t.close_date)}</Field>
                )}
                <Field label="Servicio">
                  {t.service ? (
                    <Link
                      href={`/cliente/servicios/${t.service.id}`}
                      className="text-primary hover:underline"
                    >
                      {t.service.name}
                    </Link>
                  ) : (
                    "—"
                  )}
                </Field>
              </dl>
              {t.description && (
                <div className="mt-5">
                  <p className="eyebrow text-[10px]">Descripción</p>
                  <p className="mt-1 whitespace-pre-line text-[14px] text-base-content/80">
                    {t.description}
                  </p>
                </div>
              )}
            </div>

            <div>
              <h2 className="mb-2 font-bold text-[13px]">Seguimiento</h2>
              {t.messages.length === 0 ? (
                <p className="rounded-2xl border border-base-content/10 border-dashed py-6 text-center text-[13px] text-base-content/50">
                  {t.closed
                    ? "Sin mensajes en este ticket."
                    : "Recibimos tu reporte. Aquí verás las respuestas de nuestro equipo."}
                </p>
              ) : (
                <ol className="space-y-3">
                  {t.messages.map((m) => (
                    <li
                      key={m.id}
                      className={`rounded-2xl border px-4 py-3 ${
                        m.from_customer
                          ? "ml-8 border-primary/20 bg-primary/[0.05]"
                          : "mr-8 border-base-content/10 bg-base-200/60"
                      }`}
                    >
                      <p className="flex flex-wrap justify-between gap-2 text-[11px] text-base-content/50">
                        <span className="font-bold">{m.author}</span>
                        <span>{formatDateTime(m.date)}</span>
                      </p>
                      <p className="mt-1 whitespace-pre-line text-[14px]">
                        {m.body}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        )}
      </LoadState>
    </section>
  );
}
