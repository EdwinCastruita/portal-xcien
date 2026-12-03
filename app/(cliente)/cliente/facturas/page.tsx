"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Badge,
  FilterTabs,
  ListCard,
  LoadState,
  PageHeader,
  Pager,
  useLoad,
} from "@/app/components/cliente/ui";
import { clienteApi } from "@/app/lib/cliente/api";
import {
  formatDate,
  formatMoney,
  invoiceStatus,
} from "@/app/lib/cliente/format";

type Filter = "all" | "open" | "paid";
const LIMIT = 20;

export default function FacturasPage() {
  const [status, setStatus] = useState<Filter>("all");
  const [offset, setOffset] = useState(0);

  // `?status=open` desde el resumen (sin useSearchParams: no exige Suspense)
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("status");
    if (s === "open" || s === "paid") setStatus(s);
  }, []);

  const { data, loading, error, reload } = useLoad(
    (signal) =>
      clienteApi.invoices(
        { status: status === "all" ? undefined : status, limit: LIMIT, offset },
        signal,
      ),
    [status, offset],
  );

  const changeStatus = (s: Filter) => {
    setStatus(s);
    setOffset(0);
  };

  return (
    <section className="mx-auto w-full max-w-4xl pb-6">
      <PageHeader eyebrow="Tu cuenta" title="Facturas" />
      <FilterTabs
        value={status}
        onChange={changeStatus}
        options={[
          { value: "all", label: "Todas" },
          { value: "open", label: "Por pagar" },
          { value: "paid", label: "Pagadas" },
        ]}
      />
      <LoadState
        loading={loading}
        error={error}
        onRetry={reload}
        empty={data?.items.length === 0}
        emptyText={
          status === "open"
            ? "No tienes facturas pendientes de pago."
            : "Sin facturas."
        }
      >
        {data && (
          <>
            <ListCard>
              {data.items.map((inv) => {
                const st = invoiceStatus(inv);
                const open =
                  inv.amount_residual !== 0 && inv.type === "invoice";
                return (
                  <li key={inv.id}>
                    <Link
                      href={`/cliente/facturas/${inv.id}`}
                      className="flex items-center gap-3 px-4 py-3.5 hover:bg-base-content/[0.03]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-[15px] text-base-content">
                            {inv.name}
                          </span>
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </div>
                        <p className="mt-1 text-[12px] text-base-content/50">
                          {formatDate(inv.date)}
                          {inv.date_due && inv.type === "invoice"
                            ? ` · vence ${formatDate(inv.date_due)}`
                            : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-[15px] tabular-nums">
                          {formatMoney(inv.amount_total, inv.currency)}
                        </p>
                        {open && inv.amount_residual !== inv.amount_total && (
                          <p className="text-[12px] text-warning tabular-nums">
                            Resta{" "}
                            {formatMoney(inv.amount_residual, inv.currency)}
                          </p>
                        )}
                      </div>
                      <ChevronRight className="size-4 shrink-0 text-base-content/30" />
                    </Link>
                  </li>
                );
              })}
            </ListCard>
            <Pager
              offset={offset}
              limit={LIMIT}
              total={data.total}
              onChange={setOffset}
            />
          </>
        )}
      </LoadState>
    </section>
  );
}
