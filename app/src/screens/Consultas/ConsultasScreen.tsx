"use client";
import { useMemo, useState } from "react";
import { AlertTriangle, ClipboardList, Search } from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import type { ConsultaComPaciente, Status } from "@/app/src/lib/types";
import { cn, formatBRL, formatMedia, STATUS_CONFIG } from "@/app/src/lib/utils";
import { Topbar } from "@/app/src/components/layout/Topbar";
import { StatusBadge } from "@/app/src/components/ui/StatusBadge";
import { Avatar } from "@/app/src/components/ui/Avatar";

type Filtro = "todas" | Status;

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: "todas", rotulo: "Todas" },
  { valor: "agendado", rotulo: "Agendadas" },
  { valor: "confirmado", rotulo: "Confirmadas" },
  { valor: "aguardando", rotulo: "Aguardando" },
  { valor: "em_atendimento", rotulo: "Em atendimento" },
  { valor: "realizado", rotulo: "Realizadas" },
  { valor: "cancelado", rotulo: "Canceladas" },
];

/** Tela de Consultas — lista geral, filtros e acesso ao detalhe. */
export function ConsultasScreen() {
  const { consultasDetalhadas } = useApp();
  const { verConsulta } = useUI();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [busca, setBusca] = useState("");

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return [...consultasDetalhadas]
      .filter((c) => filtro === "todas" || c.status === filtro)
      .filter((c) => !q || c.paciente.nome.toLowerCase().includes(q))
      .sort((a, b) =>
        (b.data + b.horario).localeCompare(a.data + a.horario),
      );
  }, [consultasDetalhadas, filtro, busca]);

  const contagem = useMemo(() => {
    const m: Record<string, number> = { todas: consultasDetalhadas.length };
    for (const c of consultasDetalhadas) m[c.status] = (m[c.status] ?? 0) + 1;
    return m;
  }, [consultasDetalhadas]);

  return (
    <>
      <Topbar title="Consultas" icon={<ClipboardList size={20} />} />

      <div className="flex-1 space-y-4 p-4 sm:p-5">
        {/* Filtros */}
        <div className="space-y-3 rounded-card border border-line bg-surface p-3">
          <div className="relative">
            <Search
              size={15}
              className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar consulta por paciente..."
              className="h-10 w-full rounded-xl border border-line bg-canvas pr-3 pl-9 text-sm text-ink placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FILTROS.map((f) => (
              <button
                key={f.valor}
                onClick={() => setFiltro(f.valor)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                  filtro === f.valor
                    ? "bg-primary text-white"
                    : "bg-canvas text-muted hover:bg-slate-100 hover:text-ink",
                )}
              >
                {f.rotulo}
                <span className="ml-1 opacity-70">
                  {contagem[f.valor] ?? 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Lista */}
        {lista.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-card border border-line bg-surface py-16 text-center">
            <ClipboardList size={32} className="text-slate-300" />
            <p className="text-sm text-muted">
              Nenhuma consulta encontrada com os filtros atuais.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-card border border-line bg-surface">
            {lista.map((c, i) => (
              <ConsultaItem
                key={c.id}
                consulta={c}
                primeiro={i === 0}
                onClick={() => verConsulta(c.id)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function ConsultaItem({
  consulta,
  primeiro,
  onClick,
}: {
  consulta: ConsultaComPaciente;
  primeiro: boolean;
  onClick: () => void;
}) {
  const cancelada = consulta.status === "cancelado";
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-canvas sm:px-4",
        !primeiro && "border-t border-line",
      )}
    >
      <span
        className={cn(
          "h-9 w-1 shrink-0 rounded-full",
          STATUS_CONFIG[consulta.status].dot,
        )}
      />
      <Avatar nome={consulta.paciente.nome} size="sm" />

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm font-semibold text-ink",
            cancelada && "text-muted line-through",
          )}
        >
          {consulta.paciente.nome}
        </p>
        <p className="truncate text-xs text-muted">
          <span className="capitalize">{formatMedia(consulta.data)}</span> ·{" "}
          {consulta.horario} · {consulta.tipo}
        </p>
      </div>

      <div className="hidden text-right md:block">
        <p className="text-sm font-semibold text-ink">
          {consulta.valor > 0 ? formatBRL(consulta.valor) : "—"}
        </p>
        <p className="text-xs text-muted">{consulta.convenio}</p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {consulta.atrasada && (
          <AlertTriangle size={14} className="text-status-cancelado" />
        )}
        <StatusBadge status={consulta.status} />
      </div>
    </button>
  );
}
