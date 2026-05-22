"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Moon,
  Sun,
} from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import type { ConsultaComPaciente } from "@/app/src/lib/types";
import {
  addDays,
  addMonths,
  cn,
  formatCurta,
  formatMesAno,
  fromISO,
  PERIODO_LABEL,
  periodoDe,
  todayISO,
  type Periodo,
} from "@/app/src/lib/utils";
import { Topbar } from "@/app/src/components/layout/Topbar";
import { SummaryCard } from "@/app/src/components/Cards/SummaryCard";
import { AppointmentCard } from "@/app/src/components/Cards/AppointmentCard";
import { MonthCalendar } from "@/app/src/screens/Calendario/MonthCalendar";
import { WeekView } from "@/app/src/screens/Calendario/WeekView";

type Modo = "mes" | "semana";

const ICONE_PERIODO: Record<Periodo, React.ReactNode> = {
  manha: <Sun size={14} className="text-tertiary" />,
  tarde: <CloudSun size={14} className="text-amber-500" />,
  noite: <Moon size={14} className="text-indigo-400" />,
};

/** Dashboard / Calendário — visão geral dos agendamentos. */
export function DashboardScreen() {
  const router = useRouter();
  const { consultasDetalhadas, consultasDoDia } = useApp();
  const { verConsulta, novaConsulta } = useUI();

  const [mesRef, setMesRef] = useState(todayISO());
  const [selecionado, setSelecionado] = useState(todayISO());
  const [modo, setModo] = useState<Modo>("mes");

  const doDia = consultasDoDia(selecionado);

  const resumo = useMemo(
    () => ({
      total: doDia.length,
      confirmados: doDia.filter((c) => c.status === "confirmado").length,
      aguardando: doDia.filter((c) => c.status === "aguardando").length,
      finalizados: doDia.filter((c) => c.status === "realizado").length,
    }),
    [doDia],
  );

  const grupos = useMemo(() => {
    const g: Record<Periodo, ConsultaComPaciente[]> = {
      manha: [],
      tarde: [],
      noite: [],
    };
    for (const c of doDia) g[periodoDe(c.horario)].push(c);
    return g;
  }, [doDia]);

  function navegar(dir: -1 | 1) {
    if (modo === "semana") {
      const novo = addDays(selecionado, dir * 7);
      setSelecionado(novo);
      setMesRef(novo);
    } else {
      setMesRef(addMonths(mesRef, dir));
    }
  }

  function irParaHoje() {
    setMesRef(todayISO());
    setSelecionado(todayISO());
  }

  const ehHoje = selecionado === todayISO();
  const inicioSemana = addDays(selecionado, -fromISO(selecionado).getDay());

  return (
    <>
      <Topbar title="Calendário" icon={<CalendarDays size={20} />} />

      <div className="grid flex-1 gap-5 p-4 sm:p-5 lg:grid-cols-[1fr_360px]">
        {/* ---- Calendário ---- */}
        <section className="rounded-card border border-line bg-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-ink capitalize">
                {modo === "semana"
                  ? `Semana de ${formatCurta(inicioSemana)}`
                  : formatMesAno(mesRef)}
              </h2>
              <div className="flex items-center gap-1">
                <IconBtn onClick={() => navegar(-1)} aria-label="Anterior">
                  <ChevronLeft size={16} />
                </IconBtn>
                <button
                  onClick={irParaHoje}
                  className="rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-ink hover:bg-canvas"
                >
                  Hoje
                </button>
                <IconBtn onClick={() => navegar(1)} aria-label="Próximo">
                  <ChevronRight size={16} />
                </IconBtn>
              </div>
            </div>

            {/* Alternância de visão */}
            <div className="flex items-center gap-0.5 rounded-lg border border-line bg-canvas p-0.5">
              <SegBtn ativo={modo === "mes"} onClick={() => setModo("mes")}>
                Mês
              </SegBtn>
              <SegBtn ativo={modo === "semana"} onClick={() => setModo("semana")}>
                Semana
              </SegBtn>
              <SegBtn ativo={false} onClick={() => router.push("/agenda")}>
                Dia
              </SegBtn>
            </div>
          </div>

          <div className="mt-4">
            {modo === "mes" ? (
              <MonthCalendar
                mesRef={mesRef}
                selecionado={selecionado}
                consultas={consultasDetalhadas}
                onSelecionar={setSelecionado}
              />
            ) : (
              <WeekView
                selecionado={selecionado}
                consultas={consultasDetalhadas}
                onSelecionar={setSelecionado}
                onAbrirConsulta={verConsulta}
              />
            )}
          </div>
        </section>

        {/* ---- Painel lateral ---- */}
        <aside className="flex flex-col gap-4">
          {/* Resumo */}
          <section className="rounded-card border border-line bg-surface p-4">
            <h3 className="text-sm font-bold text-ink">
              Resumo do dia{" "}
              <span className="font-medium text-muted">
                ({formatCurta(selecionado)})
              </span>
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <SummaryCard rotulo="Total" valor={resumo.total} tom="total" />
              <SummaryCard
                rotulo="Confirmados"
                valor={resumo.confirmados}
                tom="confirmado"
              />
              <SummaryCard
                rotulo="Aguardando"
                valor={resumo.aguardando}
                tom="aguardando"
              />
              <SummaryCard
                rotulo="Finalizados"
                valor={resumo.finalizados}
                tom="realizado"
              />
            </div>
          </section>

          {/* Consultas do dia */}
          <section className="rounded-card border border-line bg-surface p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink">
                {ehHoje ? "Consultas de Hoje" : "Consultas do dia"}
              </h3>
              <button
                onClick={() => router.push("/agenda")}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Ver todas
              </button>
            </div>

            {doDia.length === 0 ? (
              <div className="mt-6 flex flex-col items-center gap-2 pb-4 text-center">
                <CalendarDays size={28} className="text-slate-300" />
                <p className="text-sm text-muted">
                  Nenhuma consulta para este dia.
                </p>
                <button
                  onClick={() => novaConsulta({ data: selecionado })}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  + Novo agendamento
                </button>
              </div>
            ) : (
              <div className="mt-3 space-y-4">
                {(["manha", "tarde", "noite"] as Periodo[]).map((p) =>
                  grupos[p].length === 0 ? null : (
                    <div key={p}>
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-muted uppercase">
                        {ICONE_PERIODO[p]}
                        {PERIODO_LABEL[p]}
                      </p>
                      <div className="space-y-2">
                        {grupos[p].map((c) => (
                          <AppointmentCard
                            key={c.id}
                            consulta={c}
                            onClick={() => verConsulta(c.id)}
                          />
                        ))}
                      </div>
                    </div>
                  ),
                )}
              </div>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}

function IconBtn({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="rounded-lg border border-line p-1.5 text-muted hover:bg-canvas hover:text-ink"
      {...props}
    >
      {children}
    </button>
  );
}

function SegBtn({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-md px-3 py-1 text-xs font-semibold transition-colors",
        ativo ? "bg-surface text-primary shadow-sm" : "text-muted hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}
