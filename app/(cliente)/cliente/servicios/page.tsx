"use client";

import { ChevronRight, MapPin } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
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
import { formatSpeed, SERVICE_STATE } from "@/app/lib/cliente/format";
import type { ServiceState } from "@/app/lib/cliente/types";

type Filter = "all" | ServiceState;
const LIMIT = 50;

export default function ServiciosPage() {
  const [status, setStatus] = useState<Filter>("active");
  const [offset, setOffset] = useState(0);
  const { data, loading, error, reload } = useLoad(
    (signal) =>
      clienteApi.services(
        { status: status === "all" ? undefined : status, limit: LIMIT, offset },
        signal,
      ),
    [status, offset],
  );

  return (
    <section className="mx-auto w-full max-w-4xl pb-6">
      <PageHeader eyebrow="En operación" title="Mis servicios" />
      <FilterTabs
        value={status}
        onChange={(s) => {
          setStatus(s);
          setOffset(0);
        }}
        options={[
          { value: "active", label: "Activos" },
          { value: "suspended", label: "Suspendidos" },
          { value: "cancel", label: "Cancelados" },
          { value: "all", label: "Todos" },
        ]}
      />
      <LoadState
        loading={loading}
        error={error}
        onRetry={reload}
        empty={data?.items.length === 0}
        emptyText="Sin servicios en este estado."
      >
        {data && (
          <>
            <ListCard>
              {data.items.map((s) => {
                const st = SERVICE_STATE[s.state];
                const speed = formatSpeed(s.download_speed, s.upload_speed);
                return (
                  <li key={s.id}>
                    <Link
                      href={`/cliente/servicios/${s.id}`}
                      className="flex items-center gap-3 px-4 py-3.5 hover:bg-base-content/[0.03]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-[15px]">
                            {s.name}
                          </span>
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </div>
                        <p className="mt-0.5 text-[13px] text-base-content/70">
                          {s.product || s.description}
                          {speed ? ` · ${speed}` : ""}
                        </p>
                        {s.site && (
                          <p className="mt-1 flex items-center gap-1 text-[12px] text-base-content/50">
                            <MapPin className="size-3 shrink-0" />
                            <span className="truncate">
                              {[s.site.name, s.site.city]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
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
