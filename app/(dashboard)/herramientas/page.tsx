"use client";

import { ExternalLink, type LucideIcon, Users } from "lucide-react";

type Tool = {
  name: string;
  description: string;
  url: string;
  icon: LucideIcon;
};

// Herramientas externas para comerciales. Cada una abre en otra pestaña.
// Para agregar una nueva, súmala a este arreglo.
const TOOLS: Tool[] = [
  {
    name: "Repositorio de Prospectos",
    description: "Consulta y registra prospectos en el repositorio compartido.",
    url: "https://script.google.com/a/macros/xcien.com/s/AKfycby_HA5sG_59FMxJApmm9kk8kPmdV_LIzAh5ib4cZJOtOaDdpKjRvUVy1t_KgLTwEZ7B/exec",
    icon: Users,
  },
];

export default function HerramientasPage() {
  return (
    <div className="max-w-7xl mx-auto py-2 md:py-6 xl:py-10 space-y-6 md:space-y-10 animate-in fade-in duration-700">
      {/* ── Page Header ── */}
      <div className="space-y-3 md:space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.25em]">
            Enlaces externos
          </p>
        </div>
        <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black text-base-content tracking-tighter">
          HERRAMIENTAS
        </h1>
        <p className="text-sm font-bold text-base-content/40 uppercase tracking-tight">
          Cada herramienta se abre en otra pestaña
        </p>
      </div>

      {/* ── Tools ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
        {TOOLS.map(({ name, description, url, icon: Icon }) => (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="group card-premium elevate-1 flex flex-col gap-5 p-6 rounded-[1.5rem] md:rounded-[2rem] bg-base-200 border border-base-content/5 hover:border-primary/30 transition-all"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center transition-transform group-hover:scale-105">
                <Icon className="w-6 h-6" />
              </div>
              <ExternalLink
                className="w-4 h-4 text-base-content/35 group-hover:text-primary transition-colors"
                aria-label="Abre en otra pestaña"
              />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-black tracking-tight text-base-content">
                {name}
              </h2>
              <p className="text-sm text-base-content/55">{description}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
