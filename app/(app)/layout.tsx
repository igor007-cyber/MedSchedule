"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { BriefcaseMedical, RefreshCw, TriangleAlert } from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { UIProvider } from "@/app/src/lib/ui";
import { Sidebar } from "@/app/src/components/layout/Sidebar";

/** Shell das telas internas: guarda de sessão + sidebar + área de conteúdo. */
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UIProvider>
      <SessionGuard>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <ConnectionBanner />
            {children}
          </div>
        </div>
      </SessionGuard>
    </UIProvider>
  );
}

function SessionGuard({ children }: { children: React.ReactNode }) {
  const { hidratado, sessao } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (hidratado && !sessao) router.replace("/login");
  }, [hidratado, sessao, router]);

  if (!hidratado || !sessao) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="flex flex-col items-center gap-3">
          <span className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-primary text-white">
            <BriefcaseMedical size={24} />
          </span>
          <p className="text-sm text-muted">Carregando MedSchedule…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

/** Aviso exibido quando há falha de comunicação com o Supabase. */
function ConnectionBanner() {
  const { erroConexao, recarregar } = useApp();
  if (!erroConexao) return null;
  return (
    <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800 sm:px-6">
      <TriangleAlert size={16} className="shrink-0" />
      <span className="flex-1">{erroConexao}</span>
      <button
        onClick={recarregar}
        className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-semibold hover:bg-amber-200"
      >
        <RefreshCw size={13} />
        Tentar novamente
      </button>
    </div>
  );
}
