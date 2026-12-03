"use client";

import { ArrowRight, CircleAlert, FileText, Headset, Wifi } from "lucide-react";
import Link from "next/link";
import { Badge, LoadState, useLoad } from "@/app/components/cliente/ui";
import { clienteApi } from "@/app/lib/cliente/api";
import {
  formatDate,
  formatMoney,
  invoiceStatus,
} from "@/app/lib/cliente/format";

export default function ClienteResumenPage() {
  const { data, loading, error, reload } = useLoad(
    (signal) => clienteApi.summary(signal),
    [],
  );

  const overdue = data?.balances.filter((b) => b.overdue > 0) ?? [];
  const services = data?.services;

  return (
    <section className="mx-auto w-full max-w-5xl pb-6">
      <p className="eyebrow">Portal de clientes</p>
      <h1 className="mt-1.5 font-extrabold text-[26px] text-base-content tracking-tight md:text-[34px]">
        {data?.customer.name ?? "Resumen"}
      </h1>
      {data?.customer.vat && (
        <p className="mt-1 font-bold text-[12px] text-base-content/50 tracking-wider">
          RFC {data.customer.vat}
        </p>
      )}

      <div className="mt-6">
        <LoadState loading={loading && !data} error={error} onRetry={reload}>
          {data && services && (
            <div className="space-y-5 animate-slide-in-up">
              {overdue.length > 0 && (
                <Link
                  href="/cliente/facturas?status=open"
                  className="flex items-start gap-3 rounded-2xl border border-error/25 bg-error/[0.07] px-5 py-4 hover:bg-error/[0.1]"
                >
                  <CircleAlert className="mt-0.5 size-5 shrink-0 text-error" />
                  <div className="flex-1">
                    <p className="font-bold text-[14px] text-error">
                      Tienes saldo vencido
                    </p>
                    <p className="mt-0.5 text-[13px] text-base-content/70">
                      {overdue
                        .map(
                          (b) =>
                            `${formatMoney(b.overdue, b.currency)} en ${b.overdue_count} ${b.overdue_count === 1 ? "factura" : "facturas"}`,
                        )
                        .join(" · ")}
                    </p>
                  </div>
                  <ArrowRight className="mt-0.5 size-4 text-error" />
                </Link>
              )}

              <div className="grid gap-4 md:grid-cols-3">
                <Tile
                  href="/cliente/facturas?status=open"
                  icon={<FileText className="size-5" />}
                  label="Saldo por pagar"
                >
                  {data.balances.length === 0 ? (
                    <p className="font-extrabold text-[24px] text-success">
                      Al corriente
                    </p>
                  ) : (
                    data.balances.map((b) => (
                      <p
                        key={b.currency.name}
                        className="font-extrabold text-[24px] text-base-content tabular-nums"
                      >
                        {formatMoney(b.balance, b.currency)}
                      </p>
                    ))
                  )}
                  <p className="mt-1 text-[12px] text-base-content/50">
                    {data.open_invoices}{" "}
                    {data.open_invoices === 1
                      ? "factura abierta"
                      : "facturas abiertas"}
                  </p>
                </Tile>

                <Tile
                  href="/cliente/servicios"
                  icon={<Wifi className="size-5" />}
                  label="Servicios activos"
                >
                  <p className="font-extrabold text-[24px] text-base-content tabular-nums">
                    {services.active}
                  </p>
                  <p className="mt-1 text-[12px] text-base-content/50">
                    {services.suspended > 0
                      ? `${services.suspended} suspendido${services.suspended === 1 ? "" : "s"}`
                      : "Ninguno suspendido"}
                  </p>
                </Tile>

                <Tile
                  href="/cliente/tickets"
                  icon={<Headset className="size-5" />}
                  label="Tickets abiertos"
                >
                  <p className="font-extrabold text-[24px] text-base-content tabular-nums">
                    {data.open_tickets}
                  </p>
                  <p className="mt-1 text-[12px] text-base-content/50">
                    Seguimiento de tus reportes
                  </p>
                </Tile>
              </div>

              {data.next_due && (
                <div className="rounded-2xl border border-base-content/10 bg-base-200/60 px-5 py-4">
                  <p className="eyebrow text-[10px]">Próximo vencimiento</p>
                  <Link
                    href={`/cliente/facturas/${data.next_due.id}`}
                    className="mt-2 flex flex-wrap items-center gap-3 hover:text-primary"
                  >
                    <span className="font-extrabold text-[16px]">
                      {data.next_due.name}
                    </span>
                    <Badge tone={invoiceStatus(data.next_due).tone}>
                      {invoiceStatus(data.next_due).label}
                    </Badge>
                    <span className="ml-auto text-right">
                      <span className="block font-extrabold text-[16px] tabular-nums">
                        {formatMoney(
                          data.next_due.amount_residual,
                          data.next_due.currency,
                        )}
                      </span>
                      <span className="text-[12px] text-base-content/50">
                        vence {formatDate(data.next_due.date_due)}
                      </span>
                    </span>
                  </Link>
                </div>
              )}

              <Link
                href="/cliente/tickets/nuevo"
                className="flex items-center gap-3 rounded-2xl border border-primary/20 border-dashed bg-primary/[0.04] px-5 py-4 hover:bg-primary/[0.08]"
              >
                <Headset className="size-5 text-primary" />
                <div className="flex-1">
                  <p className="font-bold text-[14px] text-primary">
                    ¿Algo no funciona?
                  </p>
                  <p className="text-[12px] text-base-content/60">
                    Reporta una falla y te contactamos.
                  </p>
                </div>
                <ArrowRight className="size-4 text-primary" />
              </Link>
            </div>
          )}
        </LoadState>
      </div>
    </section>
  );
}

function Tile({
  href,
  icon,
  label,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-base-content/10 bg-base-200/60 px-5 py-4 transition hover:border-primary/30"
    >
      <div className="flex items-center justify-between text-primary">
        {icon}
        <ArrowRight className="size-4 opacity-0 transition group-hover:opacity-100" />
      </div>
      <p className="eyebrow mt-3 text-[10px]">{label}</p>
      <div className="mt-1">{children}</div>
    </Link>
  );
}
