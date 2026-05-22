"use client";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarPlus,
  Mail,
  Phone,
  Search,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import type { Paciente } from "@/app/src/lib/types";
import { formatBR, formatTelefone, idade } from "@/app/src/lib/utils";
import { Topbar } from "@/app/src/components/layout/Topbar";
import { Button } from "@/app/src/components/ui/Button";
import { Avatar } from "@/app/src/components/ui/Avatar";
import { Drawer } from "@/app/src/components/ui/Drawer";
import { PatientRow } from "@/app/src/components/Cards/PatientRow";
import { AppointmentCard } from "@/app/src/components/Cards/AppointmentCard";

/** Tela de Pacientes — lista, busca e cadastro. */
export function PatientsScreen() {
  const { pacientes, consultasDetalhadas } = useApp();
  const { novoPaciente, verConsulta, novaConsulta } = useUI();
  const [busca, setBusca] = useState("");
  const [selecionado, setSelecionado] = useState<Paciente | null>(null);

  // Busca pré-preenchida quando vem do campo de busca do topo.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("busca");
    if (q) setBusca(q);
  }, []);

  const consultasPorPaciente = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const c of consultasDetalhadas)
      mapa.set(c.pacienteId, (mapa.get(c.pacienteId) ?? 0) + 1);
    return mapa;
  }, [consultasDetalhadas]);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return pacientes;
    return pacientes.filter(
      (p) =>
        p.nome.toLowerCase().includes(q) ||
        p.cpf.replace(/\D/g, "").includes(q.replace(/\D/g, "")) ||
        p.email.toLowerCase().includes(q),
    );
  }, [busca, pacientes]);

  return (
    <>
      <Topbar title="Pacientes" icon={<Users size={20} />} />

      <div className="flex-1 space-y-4 p-4 sm:p-5">
        {/* Busca + ação */}
        <div className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface p-3">
          <div className="relative min-w-56 flex-1">
            <Search
              size={15}
              className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome, CPF ou e-mail..."
              className="h-10 w-full rounded-xl border border-line bg-canvas pr-3 pl-9 text-sm text-ink placeholder:text-slate-400 focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/10 focus:outline-none"
            />
          </div>
          <span className="text-sm text-muted">
            {filtrados.length} de {pacientes.length} paciente
            {pacientes.length === 1 ? "" : "s"}
          </span>
          <Button onClick={novoPaciente}>
            <UserPlus size={16} />
            Novo Paciente
          </Button>
        </div>

        {/* Lista */}
        {filtrados.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-card border border-line bg-surface py-16 text-center">
            <Users size={32} className="text-slate-300" />
            <p className="text-sm text-muted">
              Nenhum paciente encontrado para esta busca.
            </p>
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {filtrados.map((p) => (
              <PatientRow
                key={p.id}
                paciente={p}
                consultas={consultasPorPaciente.get(p.id) ?? 0}
                onClick={() => setSelecionado(p)}
              />
            ))}
          </div>
        )}
      </div>

      {selecionado && (
        <PatientDrawer
          paciente={selecionado}
          onClose={() => setSelecionado(null)}
          onAgendar={() => {
            novaConsulta({ pacienteId: selecionado.id });
            setSelecionado(null);
          }}
          onAbrirConsulta={(id) => {
            verConsulta(id);
            setSelecionado(null);
          }}
        />
      )}
    </>
  );
}

/** Painel com o perfil do paciente e seu histórico de consultas. */
function PatientDrawer({
  paciente,
  onClose,
  onAgendar,
  onAbrirConsulta,
}: {
  paciente: Paciente;
  onClose: () => void;
  onAgendar: () => void;
  onAbrirConsulta: (id: string) => void;
}) {
  const { consultasDetalhadas } = useApp();
  const consultas = consultasDetalhadas
    .filter((c) => c.pacienteId === paciente.id)
    .sort((a, b) => (b.data + b.horario).localeCompare(a.data + a.horario));

  return (
    <Drawer onClose={onClose} width="max-w-[440px]">
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-slate-100 hover:text-ink"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
          <h2 className="text-sm font-bold text-ink">Perfil do Paciente</h2>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        <section className="rounded-card border border-line bg-surface p-4">
          <div className="flex items-center gap-3">
            <Avatar nome={paciente.nome} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-ink">
                {paciente.nome}
              </p>
              <p className="text-xs text-muted">
                {paciente.nascimento
                  ? `${idade(paciente.nascimento)} anos · ${formatBR(paciente.nascimento)}`
                  : "Idade não informada"}
              </p>
            </div>
          </div>

          <dl className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
            <Linha rotulo="CPF">{paciente.cpf}</Linha>
            <Linha rotulo="Telefone">
              <span className="inline-flex items-center gap-1">
                <Phone size={12} /> {formatTelefone(paciente.telefone)}
              </span>
            </Linha>
            <Linha rotulo="E-mail">
              <span className="inline-flex items-center gap-1">
                <Mail size={12} /> {paciente.email || "—"}
              </span>
            </Linha>
          </dl>

          {paciente.observacoes && (
            <div className="mt-3 border-t border-line pt-3">
              <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
                Observações
              </p>
              <p className="mt-1 text-sm text-ink">{paciente.observacoes}</p>
            </div>
          )}
        </section>

        <section className="rounded-card border border-line bg-surface p-4">
          <h3 className="text-sm font-bold text-ink">
            Consultas ({consultas.length})
          </h3>
          <div className="mt-3 space-y-2">
            {consultas.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted">
                Nenhuma consulta registrada.
              </p>
            ) : (
              consultas.map((c) => (
                <AppointmentCard
                  key={c.id}
                  consulta={c}
                  onClick={() => onAbrirConsulta(c.id)}
                />
              ))
            )}
          </div>
        </section>
      </div>

      <footer className="border-t border-line bg-surface p-4">
        <Button block onClick={onAgendar}>
          <CalendarPlus size={16} />
          Agendar consulta
        </Button>
      </footer>
    </Drawer>
  );
}

function Linha({
  rotulo,
  children,
}: {
  rotulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-muted">{rotulo}</dt>
      <dd className="font-medium text-ink">{children}</dd>
    </div>
  );
}
