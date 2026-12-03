"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TicketRow } from "@/app/components/cliente/TicketRow";
import {
  FilterTabs,
  ListCard,
  LoadState,
  PageHeader,
  Pager,
  useLoad,
} from "@/app/components/cliente/ui";
import { clienteApi } from "@/app/lib/cliente/api";

type Filter = "open" | "closed" | "all";
const LIMIT = 20;

export default function TicketsPage() {
  const [status, setStatus] = useState<Filter>("open");
  const [offset, setOffset] = useState(0);
  const { data, loading, error, reload } = useLoad(
    (signal) =>
      clienteApi.tickets(
        { status: status === "all" ? undefined : status, limit: LIMIT, offset },
        signal,
      ),
    [status, offset],
  );

  return (
    <section className="mx-auto w-full max-w-4xl pb-6">
      <PageHeader
        eyebrow="Soporte"
        title="Mis tickets"
        actions={
          <Link
            href="/cliente/tickets/nuevo"
            className="btn-brand inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[12px] tracking-[0.08em]"
          >
            <Plus className="size-4" /> Reportar falla
          </Link>
        }
      />
      <FilterTabs
        value={status}
        onChange={(s) => {
          setStatus(s);
          setOffset(0);
        }}
        options={[
          { value: "open", label: "Abiertos" },
          { value: "closed", label: "Cerrados" },
          { value: "all", label: "Todos" },
        ]}
      />
      <LoadState
        loading={loading}
        error={error}
        onRetry={reload}
        empty={data?.items.length === 0}
        emptyText={
          status === "open" ? "No tienes tickets abiertos." : "Sin tickets."
        }
      >
        {data && (
          <>
            <ListCard>
              {data.items.map((t) => (
                <TicketRow key={t.id} ticket={t} />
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
