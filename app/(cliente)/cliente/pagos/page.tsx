"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ListCard,
  LoadState,
  PageHeader,
  Pager,
  useLoad,
} from "@/app/components/cliente/ui";
import { clienteApi } from "@/app/lib/cliente/api";
import { formatDate, formatMoney } from "@/app/lib/cliente/format";

const LIMIT = 20;

export default function PagosPage() {
  const [offset, setOffset] = useState(0);
  const { data, loading, error, reload } = useLoad(
    (signal) => clienteApi.payments({ limit: LIMIT, offset }, signal),
    [offset],
  );

  return (
    <section className="mx-auto w-full max-w-4xl pb-6">
      <PageHeader eyebrow="Tu cuenta" title="Pagos" />
      <LoadState
        loading={loading}
        error={error}
        onRetry={reload}
        empty={data?.items.length === 0}
        emptyText="Aún no hay pagos registrados."
      >
        {data && (
          <>
            <ListCard>
              {data.items.map((p) => (
                <li key={p.id} className="flex items-start gap-3 px-4 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold text-[15px]">{p.name}</p>
                    <p className="mt-0.5 text-[12px] text-base-content/50">
                      {formatDate(p.date)}
                      {p.method ? ` · ${p.method}` : ""}
                      {p.memo ? ` · ${p.memo}` : ""}
                    </p>
                    {p.invoices.length > 0 && (
                      <p className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-[12px]">
                        <span className="text-base-content/50">Aplicado a</span>
                        {p.invoices.map((inv) => (
                          <Link
                            key={inv.id}
                            href={`/cliente/facturas/${inv.id}`}
                            className="font-bold text-primary hover:underline"
                          >
                            {inv.name}
                          </Link>
                        ))}
                      </p>
                    )}
                  </div>
                  <span className="font-extrabold text-[15px] text-success tabular-nums">
                    {formatMoney(p.amount, p.currency)}
                  </span>
                </li>
              ))}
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
