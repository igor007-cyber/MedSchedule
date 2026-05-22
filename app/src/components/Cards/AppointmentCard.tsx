"use client";
import { AlertTriangle } from "lucide-react";
import type { ConsultaComPaciente } from "@/app/src/lib/types";
import { cn, STATUS_CONFIG } from "@/app/src/lib/utils";
import { StatusBadge } from "@/app/src/components/ui/StatusBadge";

interface AppointmentCardProps {
  consulta: ConsultaComPaciente;
  onClick?: () => void;
  selected?: boolean;
}

/** Card de consulta — usado no calendário, na agenda do dia e nas listas. */
export function AppointmentCard({
  consulta,
  onClick,
  selected,
}: AppointmentCardProps) {
  const cancelada = consulta.status === "cancelado";
  const emAtendimento = consulta.status === "em_atendimento";
  const destaque = selected || emAtendimento;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative w-full overflow-hidden rounded-xl border bg-surface p-3 pl-4 text-left transition-all",
        "hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-900/5",
        destaque
          ? "border-primary ring-2 ring-primary/15 bg-primary-50/40"
          : "border-line",
        cancelada && "opacity-70",
      )}
    >
      {/* Barra lateral colorida pelo status */}
      <span
        className={cn(
          "absolute top-3 bottom-3 left-0 w-1 rounded-full",
          STATUS_CONFIG[consulta.status].dot,
        )}
      />

      <div className="flex items-start gap-3">
        {/* Horário */}
        <div className="w-[52px] shrink-0 pt-0.5">
          <p className="text-sm font-bold tabular-nums text-ink">
            {consulta.horario}
          </p>
          <p className="text-[11px] text-muted">{consulta.duracao} min</p>
        </div>

        <div className="h-10 w-px shrink-0 bg-line" />

        {/* Conteúdo */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p
              className={cn(
                "truncate text-sm font-semibold text-ink",
                cancelada && "text-muted line-through",
              )}
            >
              {consulta.paciente.nome}
            </p>
            <StatusBadge status={consulta.status} />
          </div>

          <p className="mt-0.5 truncate text-xs text-muted">{consulta.tipo}</p>

          <div className="mt-2 flex items-center gap-2">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {consulta.convenio}
            </span>
            {consulta.atrasada && (
              <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-medium text-status-cancelado">
                <AlertTriangle size={11} />
                Atrasado
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
