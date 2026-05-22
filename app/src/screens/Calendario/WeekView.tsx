"use client";
import type { ConsultaComPaciente } from "@/app/src/lib/types";
import {
  addDays,
  cn,
  DIAS_SEMANA_CURTOS,
  fromISO,
  STATUS_CONFIG,
  todayISO,
} from "@/app/src/lib/utils";

interface WeekViewProps {
  /** Qualquer dia da semana a exibir. */
  selecionado: string;
  consultas: ConsultaComPaciente[];
  onSelecionar: (iso: string) => void;
  onAbrirConsulta: (id: string) => void;
}

/** Visão semanal — 7 colunas com as consultas de cada dia. */
export function WeekView({
  selecionado,
  consultas,
  onSelecionar,
  onAbrirConsulta,
}: WeekViewProps) {
  const hoje = todayISO();
  const inicio = addDays(selecionado, -fromISO(selecionado).getDay());
  const dias = Array.from({ length: 7 }, (_, i) => addDays(inicio, i));

  return (
    <div className="grid grid-cols-7 gap-2">
      {dias.map((iso) => {
        const doDia = consultas
          .filter((c) => c.data === iso)
          .sort((a, b) => a.horario.localeCompare(b.horario));
        const ehHoje = iso === hoje;
        const ehSelecionado = iso === selecionado;
        const data = fromISO(iso);

        return (
          <div
            key={iso}
            className={cn(
              "flex flex-col rounded-xl border",
              ehSelecionado ? "border-primary bg-primary-50/40" : "border-line",
            )}
          >
            <button
              onClick={() => onSelecionar(iso)}
              className="border-b border-line px-2 py-2 text-center"
            >
              <p className="text-[10px] font-semibold tracking-wide text-muted">
                {DIAS_SEMANA_CURTOS[data.getDay()]}
              </p>
              <span
                className={cn(
                  "mx-auto mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold",
                  ehHoje ? "bg-primary text-white" : "text-ink",
                )}
              >
                {data.getDate()}
              </span>
            </button>

            <div className="flex max-h-72 min-h-[120px] flex-col gap-1 overflow-y-auto p-1.5">
              {doDia.length === 0 ? (
                <p className="mt-4 text-center text-[11px] text-slate-300">
                  —
                </p>
              ) : (
                doDia.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onAbrirConsulta(c.id)}
                    className={cn(
                      "rounded-lg border border-line bg-surface px-1.5 py-1 text-left transition-colors hover:border-primary/40",
                      c.status === "cancelado" && "opacity-60",
                    )}
                  >
                    <span className="flex items-center gap-1">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full",
                          STATUS_CONFIG[c.status].dot,
                        )}
                      />
                      <span className="text-[11px] font-bold text-ink">
                        {c.horario}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted">
                      {c.paciente.nome}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
