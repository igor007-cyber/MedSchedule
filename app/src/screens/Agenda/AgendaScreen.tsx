"use client";
import { useMemo, useRef, useState } from "react";
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Moon,
  Plus,
  Sun,
} from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import type { ConsultaComPaciente } from "@/app/src/lib/types";
import {
  addDays,
  formatCurta,
  formatMedia,
  periodoDe,
  todayISO,
  type Periodo,
} from "@/app/src/lib/utils";
import { Topbar } from "@/app/src/components/layout/Topbar";
import { AppointmentCard } from "@/app/src/components/Cards/AppointmentCard";

const COLUNAS: { periodo: Periodo; titulo: string; icone: React.ReactNode }[] = [
  { periodo: "manha", titulo: "Manhã", icone: <Sun size={16} className="text-tertiary" /> },
  { periodo: "tarde", titulo: "Tarde", icone: <CloudSun size={16} className="text-amber-500" /> },
  { periodo: "noite", titulo: "Noite", icone: <Moon size={16} className="text-indigo-400" /> },
];

/** Agenda Diária — fluxo operacional do dia, agrupado por período. */
export function AgendaScreen() {
  const { consultasDoDia } = useApp();
  const { verConsulta, novaConsulta } = useUI();
  const [data, setData] = useState(todayISO());

  const doDia = consultasDoDia(data);
  const grupos = useMemo(() => {
    const g: Record<Periodo, ConsultaComPaciente[]> = {
      manha: [],
      tarde: [],
      noite: [],
    };
    for (const c of doDia) g[periodoDe(c.horario)].push(c);
    return g;
  }, [doDia]);

  return (
    <>
      <Topbar
        title="Agenda do dia"
        icon={<CalendarClock size={20} />}
        actions={<SeletorData data={data} onChange={setData} />}
      />

      <div className="flex-1 p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-3">
          {COLUNAS.map(({ periodo, titulo, icone }) => {
            const lista = grupos[periodo];
            return (
              <section
                key={periodo}
                className="flex flex-col rounded-card border border-line bg-surface"
              >
                <header className="flex items-center justify-between border-b border-line px-4 py-3">
                  <h2 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                    {icone}
                    {titulo}
                  </h2>
                  <span className="rounded-full bg-canvas px-2 py-0.5 text-xs font-semibold text-muted">
                    {lista.length} consulta{lista.length === 1 ? "" : "s"}
                  </span>
                </header>

                <div className="flex flex-1 flex-col gap-2 p-3">
                  {lista.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-400">
                      Nenhuma consulta neste período.
                    </p>
                  ) : (
                    lista.map((c) => (
                      <AppointmentCard
                        key={c.id}
                        consulta={c}
                        onClick={() => verConsulta(c.id)}
                      />
                    ))
                  )}

                  <button
                    onClick={() => novaConsulta({ data })}
                    className="mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-line py-2 text-xs font-semibold text-muted transition-colors hover:border-primary/40 hover:bg-primary-50/40 hover:text-primary"
                  >
                    <Plus size={14} />
                    Novo agendamento
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}

/** Seletor de data com navegação anterior/próximo. */
function SeletorData({
  data,
  onChange,
}: {
  data: string;
  onChange: (iso: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const ehHoje = data === todayISO();
  const rotulo = ehHoje ? `Hoje, ${formatCurta(data)}` : formatMedia(data);

  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-line bg-canvas p-0.5">
      <button
        onClick={() => onChange(addDays(data, -1))}
        className="rounded-md p-1.5 text-muted hover:bg-surface hover:text-ink"
        aria-label="Dia anterior"
      >
        <ChevronLeft size={16} />
      </button>

      <button
        onClick={() => inputRef.current?.showPicker?.()}
        className="relative flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-semibold text-ink hover:bg-surface"
      >
        <CalendarClock size={14} className="text-primary" />
        <span className="capitalize">{rotulo}</span>
        <input
          ref={inputRef}
          type="date"
          value={data}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
          tabIndex={-1}
        />
      </button>

      <button
        onClick={() => onChange(addDays(data, 1))}
        className="rounded-md p-1.5 text-muted hover:bg-surface hover:text-ink"
        aria-label="Próximo dia"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
