import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatDateTime } from "@/app/lib/cliente/format";
import type { Ticket } from "@/app/lib/cliente/types";
import { Badge } from "./ui";

export function TicketRow({ ticket: t }: { ticket: Ticket }) {
  return (
    <li>
      <Link
        href={`/cliente/tickets/${t.id}`}
        className="flex items-center gap-3 px-4 py-3.5 hover:bg-base-content/[0.03]"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[12px] text-base-content/50 tabular-nums">
              #{t.ref}
            </span>
            <Badge tone={t.closed ? "muted" : "info"}>
              {t.stage || (t.closed ? "Cerrado" : "Abierto")}
            </Badge>
          </div>
          <p className="mt-1 truncate font-bold text-[14px]">
            {t.report || t.name}
          </p>
          <p className="mt-0.5 text-[12px] text-base-content/50">
            {formatDateTime(t.create_date)}
            {t.service ? ` · ${t.service.name}` : ""}
          </p>
        </div>
        <ChevronRight className="size-4 shrink-0 text-base-content/30" />
      </Link>
    </li>
  );
}
