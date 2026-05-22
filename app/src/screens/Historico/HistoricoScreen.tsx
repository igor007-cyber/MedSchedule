"use client";
import { useMemo, useState } from "react";
import { History, Search } from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import type { ConsultaComPaciente } from "@/app/src/lib/types";
import { formatLonga } from "@/app/src/lib/utils";
import { Topbar } from "@/app/src/components/layout/Topbar";
import { StatusBadge } from "@/app/src/components/ui/StatusBadge";
import { Avatar } from "@/app/src/components/ui/Avatar";

interface Evento {
  acao: string;
  data: string; // datetime ISO
  consulta: ConsultaComPaciente;
}

/** Tela de Histórico — linha do tempo de todos os atendimentos. */
export function HistoricoScreen() {
  const { consultasDetalhadas } = useApp();
  const { verConsulta } = useUI();
  const [busca, setBusca] = useState("");

  const grupos = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const eventos: Evento[] = [];
    for (const c of consultasDetalhadas) {
      if (q && !c.paciente.nome.toLowerCase().includes(q)) continue;
      for (const h of c.historico) {
        eventos.push({ acao: h.acao, data: h.data, consulta: c });
      }
    }
    eventos.sort((a, b) => b.data.localeCompare(a.data));

    const mapa = new Map<string, Evento[]>();
    for (const e of eventos) {
      const dia = e.data.slice(0, 10);
      const lista = mapa.get(dia) ?? [];
      lista.push(e);
      mapa.set(dia, lista);
    }
    return [...mapa.entries()];
  }, [consultasDetalhadas, busca]);

  const totalEventos = grupos.reduce((s, [, e]) => s + e.length, 0);

  return (
    <>
      <Topbar title="Histórico" icon={<History size={20} />} />

      <div className="flex-1 space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface p-3">
          <div className="relative min-w-56 flex-1">
            <Search
              size={15}
              className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Filtrar histórico por paciente..."
              className="h-10 w-full rounded-xl border border-line bg-canvas pr-3 pl-9 text-sm text-ink placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10 focus:outline-none"
            />
          </div>
          <span className="text-sm text-muted">
            {totalEventos} registro{totalEventos === 1 ? "" : "s"}
          </span>
        </div>

        {grupos.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-card border border-line bg-surface py-16 text-center">
            <History size={32} className="text-slate-300" />
            <p className="text-sm text-muted">Nenhum registro encontrado.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {grupos.map(([dia, eventos]) => (
              <section
                key={dia}
                className="rounded-card border border-line bg-surface p-4"
              >
                <h2 className="text-xs font-bold tracking-wide text-muted uppercase">
                  {formatLonga(dia)}
                </h2>
                <ol className="mt-3 space-y-1">
                  {eventos.map((e, i) => (
                    <li key={i}>
                      <button
                        onClick={() => verConsulta(e.consulta.id)}
                        className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-canvas"
                      >
                        <span className="w-12 shrink-0 text-xs font-semibold tabular-nums text-muted">
                          {e.data.slice(11, 16)}
                        </span>
                        <Avatar nome={e.consulta.paciente.nome} size="xs" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm text-ink">
                            {e.acao}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {e.consulta.paciente.nome}
                          </span>
                        </span>
                        <StatusBadge status={e.consulta.status} />
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
