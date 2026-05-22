"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseMedical, ChevronsUpDown, Plus } from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import { cn, iniciais } from "@/app/src/lib/utils";
import { NAV } from "./nav-items";

/** Barra lateral de navegação — presente em todas as telas internas. */
export function Sidebar() {
  const pathname = usePathname();
  const { clinica } = useApp();
  const { novaConsulta, toast } = useUI();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar text-sidebar-text md:flex">
      {/* Marca */}
      <div className="flex items-center gap-2.5 px-5 pt-5 pb-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
          <BriefcaseMedical size={20} />
        </span>
        <div className="leading-tight">
          <p className="text-[15px] font-bold">MedSchedule</p>
          <p className="text-[11px] text-sidebar-muted">Medical SaaS</p>
        </div>
      </div>

      {/* Ação principal */}
      <div className="px-3 pb-3">
        <button
          onClick={() => novaConsulta()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
        >
          <Plus size={17} />
          Novo Agendamento
        </button>
      </div>

      {/* Navegação */}
      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV.map(({ href, label, icon: Icon }) => {
          const ativo = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                ativo
                  ? "bg-primary text-white shadow-sm shadow-primary/40"
                  : "text-sidebar-muted hover:bg-sidebar-soft hover:text-sidebar-text",
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Clínica */}
      <div className="border-t border-sidebar-line p-3">
        <button
          onClick={() => toast("Troca de clínica disponível em breve.", "info")}
          className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left hover:bg-sidebar-soft"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/90 text-xs font-bold text-white">
            {iniciais(clinica)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-sidebar-text">
              {clinica}
            </span>
            <span className="block text-[11px] text-sidebar-muted">
              Plano Premium
            </span>
          </span>
          <ChevronsUpDown size={15} className="text-sidebar-muted" />
        </button>
      </div>
    </aside>
  );
}
