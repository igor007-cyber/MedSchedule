"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  BriefcaseMedical,
  LogOut,
  Menu,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import { cn, iniciais } from "@/app/src/lib/utils";
import { NAV } from "./nav-items";

interface TopbarProps {
  title: string;
  icon: React.ReactNode;
  /** Conteúdo à direita; ausente = busca + botão de novo agendamento. */
  actions?: React.ReactNode;
}

/** Cabeçalho fixo das telas internas. */
export function Topbar({ title, icon, actions }: TopbarProps) {
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur-md sm:px-6">
        <button
          onClick={() => setMenuAberto(true)}
          className="rounded-lg p-2 text-muted hover:bg-slate-100 md:hidden"
          aria-label="Abrir menu"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-primary">{icon}</span>
          <h1 className="text-lg font-bold text-ink">{title}</h1>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {actions ?? <DefaultActions />}
          <NotificationsButton />
          <UserMenu />
        </div>
      </header>

      {menuAberto && <MobileNav onClose={() => setMenuAberto(false)} />}
    </>
  );
}

function DefaultActions() {
  const router = useRouter();
  const { novaConsulta } = useUI();
  const [busca, setBusca] = useState("");

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push(
            busca.trim()
              ? `/pacientes?busca=${encodeURIComponent(busca.trim())}`
              : "/pacientes",
          );
        }}
        className="hidden sm:block"
      >
        <div className="relative">
          <Search
            size={15}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar paciente..."
            className="h-9 w-56 rounded-lg border border-line bg-canvas pr-3 pl-9 text-sm text-ink placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10 focus:outline-none"
          />
        </div>
      </form>

      <button
        onClick={() => novaConsulta()}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
      >
        <Plus size={16} />
        <span className="hidden sm:inline">Novo agendamento</span>
      </button>
    </>
  );
}

function NotificationsButton() {
  const { toast } = useUI();
  return (
    <button
      onClick={() => toast("Você está em dia — sem novas notificações.", "info")}
      className="relative rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-ink"
      aria-label="Notificações"
    >
      <Bell size={18} />
      <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-status-cancelado ring-2 ring-surface" />
    </button>
  );
}

function UserMenu() {
  const router = useRouter();
  const { sessao, sair } = useApp();
  const [aberto, setAberto] = useState(false);
  const nome = sessao?.nome ?? "Profissional";

  return (
    <div className="relative">
      <button
        onClick={() => setAberto((v) => !v)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-white ring-2 ring-primary/20"
        aria-label="Conta"
      >
        {iniciais(nome)}
      </button>

      {aberto && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setAberto(false)} />
          <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
            <div className="border-b border-line px-3.5 py-3">
              <p className="truncate text-sm font-semibold text-ink">{nome}</p>
              <p className="truncate text-xs text-muted">
                {sessao?.email ?? "—"}
              </p>
            </div>
            <button
              onClick={() => {
                sair();
                router.push("/login");
              }}
              className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-status-cancelado hover:bg-red-50"
            >
              <LogOut size={15} />
              Sair da conta
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** Menu de navegação para telas pequenas (drawer da esquerda). */
function MobileNav({ onClose }: { onClose: () => void }) {
  const pathname = usePathname();
  return (
    <div
      className="ms-fade fixed inset-0 z-50 flex bg-slate-900/45 backdrop-blur-[2px] md:hidden"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="ms-slide-in flex h-full w-64 flex-col bg-sidebar text-sidebar-text">
        <div className="flex items-center justify-between px-5 pt-5 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
              <BriefcaseMedical size={20} />
            </span>
            <p className="text-[15px] font-bold">MedSchedule</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-sidebar-muted hover:bg-sidebar-soft"
            aria-label="Fechar menu"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="space-y-1 px-3 py-2">
          {NAV.map(({ href, label, icon: Icon }) => {
            const ativo = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                  ativo
                    ? "bg-primary text-white"
                    : "text-sidebar-muted hover:bg-sidebar-soft hover:text-sidebar-text",
                )}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </div>
  );
}
