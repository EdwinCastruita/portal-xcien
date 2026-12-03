"use client";

// Rol del usuario en el portal (lo calcula Odoo, ver
// wispi_portal_api/models/res_users.py):
//  - "sales": tiene algún grupo de Ventas → Dashboard, Solicitudes y Asistencia.
//  - "staff": empleado sin grupo de Ventas (usuario interno o portal) → solo
//    el checador (/asistencia).
//  - "customer": usuario portal sin empleado ligado → Portal de clientes
//    (/cliente). No ve nada de ARGO.
//
// Lo informa Odoo (`role`, o `is_sales` en versiones anteriores, en /login y
// /me) y se guarda en la cookie
// `portal_role` para que `proxy.ts` redirija desde el servidor. Es un control
// de navegación, no de seguridad: los datos siguen sujetos a los permisos
// de Odoo. Si la cookie falta (sesión previa o módulo sin actualizar), se
// trata como "sales" para no dejar fuera a nadie.

import { useEffect, useState } from "react";
import { getCookie } from "./api";

// Duplicado a propósito en `proxy.ts` (no puede importar este módulo).
export const ROLE_COOKIE = "portal_role";
const ROLE_EVENT = "portal-role-changed";

export type PortalRole = "sales" | "staff" | "customer";

/** Rutas exclusivas de comerciales (mismo arreglo que `SALES_ONLY` en proxy.ts). */
export const SALES_ONLY = [
  "/dashboard",
  "/solicitud",
  "/solicitudes",
  "/configuracion",
];

/** Rutas exclusivas de clientes (mismo arreglo que `CUSTOMER_ONLY` en proxy.ts). */
export const CUSTOMER_ONLY = ["/cliente"];

const under = (pathname: string, list: string[]) =>
  list.some((p) => pathname === p || pathname.startsWith(`${p}/`));

export function isSalesPath(pathname: string) {
  return under(pathname, SALES_ONLY);
}

export function isCustomerPath(pathname: string) {
  return under(pathname, CUSTOMER_ONLY);
}

/** ¿Puede ese rol abrir esa ruta? (mismas reglas que `proxy.ts`) */
export function canVisit(role: PortalRole | null, pathname: string) {
  if (role === "customer") return isCustomerPath(pathname);
  if (isCustomerPath(pathname)) return false;
  return !(role === "staff" && isSalesPath(pathname));
}

/** Rol guardado, o null si aún no se conoce. */
export function getRole(): PortalRole | null {
  const v = getCookie(ROLE_COOKIE);
  return v === "sales" || v === "staff" || v === "customer" ? v : null;
}

/**
 * Guarda el rol que informa Odoo (`role`, o `is_sales` si el módulo aún no
 * está actualizado). Ignora valores desconocidos.
 */
export function saveRole(
  data:
    | {
        role?: unknown;
        is_sales?: unknown;
      }
    | null
    | undefined,
): PortalRole | null {
  const r = data?.role;
  let role: PortalRole;
  if (r === "sales" || r === "staff" || r === "customer") role = r;
  else if (typeof data?.is_sales === "boolean")
    role = data.is_sales ? "sales" : "staff";
  else return null;
  // biome-ignore lint/suspicious/noDocumentCookie: cookie leída por proxy.ts
  document.cookie = `${ROLE_COOKIE}=${role}; path=/`;
  window.dispatchEvent(new Event(ROLE_EVENT));
  return role;
}

export function homePath(role: PortalRole | null = getRole()) {
  if (role === "customer") return "/cliente";
  return role === "staff" ? "/asistencia" : "/dashboard";
}

/** Rol actual en componentes cliente; null hasta montar o si no se conoce. */
export function useRole(): PortalRole | null {
  const [role, setRole] = useState<PortalRole | null>(null);
  useEffect(() => {
    const sync = () => setRole(getRole());
    sync();
    window.addEventListener(ROLE_EVENT, sync);
    return () => window.removeEventListener(ROLE_EVENT, sync);
  }, []);
  return role;
}
