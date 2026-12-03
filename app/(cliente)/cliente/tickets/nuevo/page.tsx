"use client";

import { Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LoadState, PageHeader, useLoad } from "@/app/components/cliente/ui";
import { useToast } from "@/app/components/ToastContext";
import { clienteApi } from "@/app/lib/cliente/api";
import type { ReportType } from "@/app/lib/cliente/types";

const MAX = 4000;

export default function NuevoTicketPage() {
  const router = useRouter();
  const toast = useToast();
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [reportId, setReportId] = useState<number | null>(null);
  const [reportTypes, setReportTypes] = useState<ReportType[]>([]);
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Servicios a los que se puede reportar (activos y suspendidos)
  const services = useLoad(async (signal) => {
    const [active, suspended] = await Promise.all([
      clienteApi.services({ status: "active", limit: 100 }, signal),
      clienteApi.services({ status: "suspended", limit: 100 }, signal),
    ]);
    return [...active.items, ...suspended.items];
  }, []);

  // `?servicio=<id>` desde el detalle del servicio
  useEffect(() => {
    const list = services.data;
    if (!list?.length) return;
    const fromUrl = Number(
      new URLSearchParams(window.location.search).get("servicio"),
    );
    setServiceId((current) => {
      if (current) return current;
      if (list.some((s) => s.id === fromUrl)) return fromUrl;
      return list.length === 1 ? list[0].id : null;
    });
  }, [services.data]);

  useEffect(() => {
    setReportId(null);
    setReportTypes([]);
    if (!serviceId) return;
    const controller = new AbortController();
    clienteApi
      .reportTypes(serviceId, controller.signal)
      .then(setReportTypes)
      .catch(() => undefined);
    return () => controller.abort();
  }, [serviceId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!serviceId) return setError("Elige el servicio con la falla.");
    if (!description.trim()) return setError("Describe el problema.");
    setSending(true);
    try {
      const ticket = await clienteApi.createTicket({
        service_id: serviceId,
        description: description.trim(),
        report_id: reportId,
      });
      toast.success("Recibimos tu reporte. Te contactaremos pronto.");
      router.push(`/cliente/tickets/${ticket.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar.");
      setSending(false);
    }
  };

  const fieldCls =
    "mt-1.5 w-full rounded-xl border border-base-content/15 bg-base-100 px-4 py-3 text-[14px] outline-none focus:border-primary";

  return (
    <section className="mx-auto w-full max-w-2xl pb-6">
      <PageHeader
        eyebrow="Soporte"
        title="Reportar una falla"
        back={{ href: "/cliente/tickets", label: "Mis tickets" }}
      />
      <LoadState
        loading={services.loading}
        error={services.error}
        onRetry={services.reload}
        empty={services.data?.length === 0}
        emptyText="No tienes servicios activos para reportar."
      >
        <form
          onSubmit={submit}
          className="space-y-5 rounded-2xl border border-base-content/10 bg-base-200/60 p-5 animate-slide-in-up"
        >
          <label className="block">
            <span className="eyebrow text-[10px]">Servicio</span>
            <select
              className={fieldCls}
              value={serviceId ?? ""}
              onChange={(e) => setServiceId(Number(e.target.value) || null)}
            >
              <option value="">Elige el servicio…</option>
              {services.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {s.site?.name ? ` · ${s.site.name}` : ""}
                  {s.state === "suspended" ? " (suspendido)" : ""}
                </option>
              ))}
            </select>
          </label>

          {reportTypes.length > 0 && (
            <label className="block">
              <span className="eyebrow text-[10px]">Tipo de problema</span>
              <select
                className={fieldCls}
                value={reportId ?? ""}
                onChange={(e) => setReportId(Number(e.target.value) || null)}
              >
                <option value="">Otro / no estoy seguro</option>
                {reportTypes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block">
            <span className="eyebrow text-[10px]">¿Qué está pasando?</span>
            <textarea
              className={`${fieldCls} min-h-36 resize-y`}
              maxLength={MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Desde las 9:00 no hay internet en la sucursal; el equipo tiene luces encendidas."
            />
            <span className="mt-1 block text-right text-[11px] text-base-content/40 tabular-nums">
              {description.length}/{MAX}
            </span>
          </label>

          {error && <p className="text-[13px] text-error">{error}</p>}

          <button
            type="submit"
            disabled={sending}
            className="btn-brand flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm tracking-[0.1em] disabled:opacity-40"
          >
            {sending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            {sending ? "Enviando…" : "Enviar reporte"}
          </button>
        </form>
      </LoadState>
    </section>
  );
}
