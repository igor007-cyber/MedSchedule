"use client";
import type { ConsultaComPaciente } from "@/app/src/lib/types";
import {
  cn,
  DIAS_SEMANA_CURTOS,
  fromISO,
  gradeDoMes,
  STATUS_CONFIG,
  todayISO,
} from "@/app/src/lib/utils";

interface MonthCalendarProps {
  /** Mês visível (qualquer dia dele). */
  mesRef: string;
  selecionado: string;
  consultas: ConsultaComPaciente[];
  onSelecionar: (iso: string) => void;
}

/** Grade do calendário mensal — dias com indicadores de consultas. */
export function MonthCalendar({
  mesRef,
  selecionado,
  consultas,
  onSelecionar,
}: MonthCalendarProps) {
  const hoje = todayISO();
  const semanas = gradeDoMes(mesRef);

  const porDia = new Map<string, ConsultaComPaciente[]>();
  for (const c of consultas) {
    const lista = porDia.get(c.data) ?? [];
    lista.push(c);
    porDia.set(c.data, lista);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line">
      {/* Cabeçalho dos dias da semana */}
      <div className="grid grid-cols-7 border-b border-line bg-canvas">
        {DIAS_SEMANA_CURTOS.map((d) => (
          <div
            key={d}
            className="py-2 text-center text-[11px] font-semibold tracking-wide text-muted"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Semanas */}
      <div className="grid grid-cols-7">
        {semanas.flat().map(({ iso, doMes }, i) => {
          const lista = porDia.get(iso) ?? [];
          const ativas = lista.filter((c) => c.status !== "cancelado");
          const ehHoje = iso === hoje;
          const ehSelecionado = iso === selecionado;
          const numero = fromISO(iso).getDate();

          return (
            <button
              key={iso}
              onClick={() => onSelecionar(iso)}
              className={cn(
                "relative flex min-h-[92px] flex-col gap-1 border-r border-b border-line p-1.5 text-left transition-colors",
                i % 7 === 6 && "border-r-0",
                !doMes && "bg-slate-50/60",
                ehSelecionado
                  ? "z-10 ring-2 ring-primary ring-inset bg-primary-50/50"
                  : "hover:bg-canvas",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                  !doMes && "text-slate-300",
                  doMes && !ehHoje && "text-ink",
                  ehHoje && "bg-primary text-white",
                )}
              >
                {numero}
              </span>

              {/* Indicadores de consultas */}
              {ativas.length > 0 && (
                <div className="flex flex-wrap gap-0.5">
                  {ativas.slice(0, 4).map((c) => (
                    <span
                      key={c.id}
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        STATUS_CONFIG[c.status].dot,
                      )}
                    />
                  ))}
                  {ativas.length > 4 && (
                    <span className="text-[9px] leading-none font-semibold text-muted">
                      +{ativas.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Resumo no dia selecionado */}
              {ehSelecionado && ativas.length > 0 && (
                <span className="mt-auto rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {ativas.length} consulta{ativas.length === 1 ? "" : "s"}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
