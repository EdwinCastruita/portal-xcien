"use client";

import { FileCode2, FileDown } from "lucide-react";
import { use } from "react";
import {
  Badge,
  Field,
  LoadState,
  PageHeader,
  useLoad,
} from "@/app/components/cliente/ui";
import { clienteApi, invoiceFileUrl } from "@/app/lib/cliente/api";
import {
  formatDate,
  formatMoney,
  invoiceStatus,
} from "@/app/lib/cliente/format";

export default function FacturaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number(use(params).id);
  const {
    data: inv,
    loading,
    error,
    reload,
  } = useLoad((signal) => clienteApi.invoice(id, signal), [id]);
  const st = inv ? invoiceStatus(inv) : null;

  return (
    <section className="mx-auto w-full max-w-4xl pb-6">
      <PageHeader
        eyebrow={inv?.type === "refund" ? "Nota de crédito" : "Factura"}
        title={inv?.name ?? "Factura"}
        back={{ href: "/cliente/facturas", label: "Facturas" }}
        actions={
          inv && (
            <>
              <a
                href={invoiceFileUrl(inv.id, "pdf")}
                className="btn-brand inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[12px] tracking-[0.08em]"
              >
                <FileDown className="size-4" /> PDF
              </a>
              {inv.has_xml && (
                <a
                  href={invoiceFileUrl(inv.id, "xml")}
                  className="inline-flex items-center gap-2 rounded-xl border border-base-content/15 px-4 py-2.5 font-bold text-[12px] uppercase tracking-[0.08em] hover:bg-base-content/5"
                >
                  <FileCode2 className="size-4" /> XML
                </a>
              )}
            </>
          )
        }
      />
      <LoadState loading={loading} error={error} onRetry={reload}>
        {inv && st && (
          <div className="space-y-5 animate-slide-in-up">
            <div className="rounded-2xl border border-base-content/10 bg-base-200/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Badge tone={st.tone}>{st.label}</Badge>
                <div className="text-right">
                  <p className="eyebrow text-[10px]">
                    {inv.amount_residual !== 0 ? "Por pagar" : "Total"}
                  </p>
                  <p className="font-extrabold text-[26px] tabular-nums">
                    {formatMoney(
                      inv.amount_residual !== 0
                        ? inv.amount_residual
                        : inv.amount_total,
                      inv.currency,
                    )}
                  </p>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
                <Field label="Fecha">{formatDate(inv.date)}</Field>
                <Field label="Vencimiento">{formatDate(inv.date_due)}</Field>
                <Field label="Total">
                  {formatMoney(inv.amount_total, inv.currency)}
                </Field>
                <Field label="Referencia">{inv.reference || "—"}</Field>
              </dl>
              {inv.cfdi_uuid && (
                <p className="mt-4 break-all text-[11px] text-base-content/50">
                  Folio fiscal (UUID): {inv.cfdi_uuid}
                </p>
              )}
            </div>

            <div>
              <h2 className="mb-2 font-bold text-[13px]">Conceptos</h2>
              <div className="overflow-x-auto rounded-2xl border border-base-content/10 bg-base-200/60">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-base-content/10 border-b text-left text-[10px] text-base-content/50 uppercase tracking-[0.08em]">
                      <th className="px-4 py-2.5 font-bold">Concepto</th>
                      <th className="px-4 py-2.5 text-right font-bold">
                        Cant.
                      </th>
                      <th className="px-4 py-2.5 text-right font-bold">
                        Precio
                      </th>
                      <th className="px-4 py-2.5 text-right font-bold">
                        Importe
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-base-content/10">
                    {inv.lines.map((l, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: las líneas no traen id
                      <tr key={i}>
                        <td className="px-4 py-3">{l.name}</td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {l.quantity}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatMoney(l.price_unit, inv.currency)}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {formatMoney(l.subtotal, inv.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-base-content/10 border-t text-[13px]">
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 pt-3 text-right text-base-content/60"
                      >
                        Subtotal
                      </td>
                      <td className="px-4 pt-3 text-right tabular-nums">
                        {formatMoney(inv.amount_untaxed, inv.currency)}
                      </td>
                    </tr>
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 text-right text-base-content/60"
                      >
                        Impuestos
                      </td>
                      <td className="px-4 text-right tabular-nums">
                        {formatMoney(inv.amount_tax, inv.currency)}
                      </td>
                    </tr>
                    <tr>
                      <td
                        colSpan={3}
                        className="px-4 pb-3 text-right font-bold"
                      >
                        Total
                      </td>
                      <td className="px-4 pb-3 text-right font-extrabold tabular-nums">
                        {formatMoney(inv.amount_total, inv.currency)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div>
              <h2 className="mb-2 font-bold text-[13px]">Pagos aplicados</h2>
              {inv.payments.length === 0 ? (
                <p className="rounded-2xl border border-base-content/10 border-dashed py-6 text-center text-[13px] text-base-content/50">
                  Aún no hay pagos aplicados a esta factura.
                </p>
              ) : (
                <ul className="divide-y divide-base-content/10 overflow-hidden rounded-2xl border border-base-content/10 bg-base-200/60">
                  {inv.payments.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <div className="flex-1">
                        <p className="font-bold text-[14px]">{p.name}</p>
                        <p className="text-[12px] text-base-content/50">
                          {formatDate(p.date)}
                          {p.method ? ` · ${p.method}` : ""}
                        </p>
                      </div>
                      <span className="font-extrabold text-[14px] text-success tabular-nums">
                        {formatMoney(p.amount, p.currency)}
                      </span>
                    </li>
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
