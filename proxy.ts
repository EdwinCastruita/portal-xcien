import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Debe coincidir con `SESSION_COOKIE` de `app/lib/api.ts`. No se importa
// directamente porque ese módulo no es válido en el runtime de middleware.
const SESSION_COOKIE = "portal_sid";
// Rol del usuario (`app/lib/role.ts`): "sales" | "staff" | "customer".
const ROLE_COOKIE = "portal_role";

/**
 * Guard de sesión:
 *  - sin cookie `portal_sid` en una ruta protegida  -> redirige a `/`
 *  - con cookie en `/` (login)                      -> redirige al inicio del rol
 *  - rol "staff" (sin grupo de Ventas) en ruta de ventas -> `/asistencia`
 *  - rol "customer" fuera de `/cliente` -> `/cliente`; nadie más entra a `/cliente`
 */
const PROTECTED = [
  "/dashboard",
  "/solicitud",
  "/solicitudes",
  "/configuracion",
  "/asistencia",
  "/cliente",
];

// Solo comerciales; quien es "staff" se manda al checador.
// Mismo arreglo que `SALES_ONLY` en `app/lib/role.ts`.
const SALES_ONLY = ["/dashboard", "/solicitud", "/solicitudes", "/configuracion"];
// Solo clientes. Mismo arreglo que `CUSTOMER_ONLY` en `app/lib/role.ts`.
const CUSTOMER_ONLY = ["/cliente"];

const under = (pathname: string, list: string[]) =>
  list.some((p) => pathname === p || pathname.startsWith(`${p}/`));

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = Boolean(req.cookies.get(SESSION_COOKIE)?.value);
  const role = req.cookies.get(ROLE_COOKIE)?.value;
  const home =
    role === "customer"
      ? "/cliente"
      : role === "staff"
        ? "/asistencia"
        : "/dashboard";

  if (under(pathname, PROTECTED) && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  const isCustomerPath = under(pathname, CUSTOMER_ONLY);
  const forbidden =
    role === "customer"
      ? !isCustomerPath
      : isCustomerPath || (role === "staff" && under(pathname, SALES_ONLY));
  if (hasSession && (pathname === "/" || forbidden)) {
    const url = req.nextUrl.clone();
    url.pathname = home;
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // todo menos assets estáticos y la API interna de Next
  matcher: ["/((?!api/portal|api/attendance|web/image|sw\\.js|manifest\\.webmanifest|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
