import CustomerAvatar from "../components/cliente/CustomerAvatar";
import MobileMenuButton from "../components/ui/MobileMenuButton";
import { MobileSidebarProvider } from "../components/ui/MobileSidebarContext";
import Sidebar from "../components/ui/Sidebar";
import ThemeMenu from "../components/ui/ThemeMenu";
import TopBarTitle from "../components/ui/TopBarTitle";

/**
 * Portal de Clientes (rol "customer"). Mismo shell visual que ARGO, pero sin
 * checador, notificaciones de ventas ni estado de asistencia: el cliente solo
 * habla con `/api/portal/cliente/*`. `proxy.ts` impide que otros roles entren
 * aquí y que el cliente salga de `/cliente`.
 */
export default function ClienteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MobileSidebarProvider>
      <div className="h-dvh bg-base-100 text-base-content overflow-hidden relative">
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-[36rem] h-[36rem] bg-primary/[0.05] blur-[140px] rounded-full" />
          <div className="absolute -bottom-40 -left-20 w-[28rem] h-[28rem] bg-primary/[0.04] blur-[130px] rounded-full" />
        </div>

        <div className="relative z-10 flex w-full">
          <Sidebar />
          <div className="flex-1 min-w-0 flex flex-col h-dvh overflow-y-auto overflow-x-hidden">
            <div className="relative h-16 md:h-20 px-4 sm:px-5 md:px-6 lg:px-8 xl:px-10 flex items-center justify-between gap-3 bg-base-100/60 backdrop-blur-md sticky top-0 z-40 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <MobileMenuButton />
                <TopBarTitle />
              </div>
              <div className="flex items-center gap-1 sm:gap-2">
                <ThemeMenu />
                <CustomerAvatar />
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-primary/40 via-base-content/10 to-transparent" />
            </div>
            <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 sm:p-5 md:p-6 lg:p-8 xl:p-10">
              {children}
            </main>
          </div>
        </div>
      </div>
    </MobileSidebarProvider>
  );
}
