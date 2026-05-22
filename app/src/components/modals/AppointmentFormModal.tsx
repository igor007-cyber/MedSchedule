"use client";
import { useMemo, useState } from "react";
import {
  CalendarPlus,
  Check,
  Pencil,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import type { Consulta, Paciente } from "@/app/src/lib/types";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import {
  agoraHHMM,
  CONVENIOS,
  SLOTS,
  TIPOS_CONSULTA,
  todayISO,
} from "@/app/src/lib/utils";
import { Modal } from "@/app/src/components/ui/Modal";
import { Button } from "@/app/src/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/app/src/components/ui/Field";
import { Avatar } from "@/app/src/components/ui/Avatar";
import { NewPatientModal } from "./NewPatientModal";

interface AppointmentFormModalProps {
  /** Consulta a editar; ausente = novo agendamento. */
  consulta?: Consulta;
  /** Pré-preenchimentos ao criar (data e/ou paciente vindos da tela). */
  prefill?: { data?: string; pacienteId?: string };
  onClose: () => void;
}

/** Modal de Novo Agendamento / Edição de Consulta (mesmo formulário). */
export function AppointmentFormModal({
  consulta,
  prefill,
  onClose,
}: AppointmentFormModalProps) {
  const { pacientes, horariosOcupados, criarConsulta, atualizarConsulta } =
    useApp();
  const { toast } = useUI();
  const edicao = !!consulta;

  const [pacienteId, setPacienteId] = useState(
    consulta?.pacienteId ?? prefill?.pacienteId ?? "",
  );
  const [busca, setBusca] = useState("");
  const [listaAberta, setListaAberta] = useState(false);
  const [data, setData] = useState(consulta?.data ?? prefill?.data ?? todayISO());
  const [horario, setHorario] = useState(consulta?.horario ?? "");
  const [tipo, setTipo] = useState(consulta?.tipo ?? TIPOS_CONSULTA[0]);
  const [convenio, setConvenio] = useState(consulta?.convenio ?? CONVENIOS[0]);
  const [valor, setValor] = useState(String(consulta?.valor ?? ""));
  const [observacoes, setObservacoes] = useState(consulta?.observacoes ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [erroPaciente, setErroPaciente] = useState(false);
  const [cadastroAberto, setCadastroAberto] = useState(false);

  const pacienteSel = pacientes.find((p) => p.id === pacienteId);

  const sugestoes = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return pacientes.slice(0, 6);
    return pacientes
      .filter(
        (p) =>
          p.nome.toLowerCase().includes(q) ||
          p.cpf.replace(/\D/g, "").includes(q.replace(/\D/g, "")),
      )
      .slice(0, 6);
  }, [busca, pacientes]);

  // Horários ocupados na data escolhida (a própria consulta é ignorada na edição).
  const ocupados = useMemo(
    () => new Set(horariosOcupados(data, consulta?.id)),
    [horariosOcupados, data, consulta?.id],
  );
  const ehHoje = data === todayISO();
  const agora = agoraHHMM();

  function selecionarPaciente(p: Paciente) {
    setPacienteId(p.id);
    setBusca("");
    setListaAberta(false);
    setErroPaciente(false);
  }

  function salvar() {
    if (!pacienteId) {
      setErroPaciente(true);
      setErro("Selecione um paciente para o agendamento.");
      return;
    }
    if (!horario) {
      setErro("Selecione um horário disponível.");
      return;
    }
    const dados = {
      pacienteId,
      data,
      horario,
      duracao: consulta?.duracao ?? 30,
      tipo,
      convenio,
      valor: Number(valor) || 0,
      observacoes: observacoes.trim(),
    };
    const res = edicao
      ? atualizarConsulta(consulta!.id, dados)
      : criarConsulta(dados);
    if (!res.ok) {
      setErro(res.erro ?? "Não foi possível salvar.");
      return;
    }
    toast(
      edicao ? "Consulta atualizada com sucesso." : "Agendamento criado com sucesso.",
      "sucesso",
    );
    onClose();
  }

  return (
    <>
      <Modal onClose={onClose} size="md">
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              {edicao ? <Pencil size={17} /> : <CalendarPlus size={18} />}
            </span>
            <h2 className="text-base font-bold text-ink">
              {edicao ? "Editar Consulta" : "Novo Agendamento"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-slate-100 hover:text-ink"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </header>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto px-6 py-5">
          {/* Paciente */}
          <Field label="Paciente" required error={erroPaciente ? erro ?? "" : ""}>
            {pacienteSel ? (
              <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary-50/50 px-3 py-2">
                <Avatar nome={pacienteSel.nome} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">
                    {pacienteSel.nome}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {pacienteSel.cpf}
                  </p>
                </div>
                {!edicao && (
                  <button
                    onClick={() => setPacienteId("")}
                    className="rounded-md p-1 text-muted hover:bg-white hover:text-ink"
                    aria-label="Trocar paciente"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-start gap-2">
                <div className="relative flex-1">
                  <Input
                    icon={<Search size={15} />}
                    value={busca}
                    onChange={(e) => {
                      setBusca(e.target.value);
                      setListaAberta(true);
                    }}
                    onFocus={() => setListaAberta(true)}
                    onBlur={() => setTimeout(() => setListaAberta(false), 150)}
                    placeholder="Buscar paciente por nome ou CPF..."
                    invalid={erroPaciente}
                  />
                  {listaAberta && (
                    <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
                      {sugestoes.length === 0 ? (
                        <p className="px-3 py-3 text-xs text-muted">
                          Nenhum paciente encontrado.
                        </p>
                      ) : (
                        sugestoes.map((p) => (
                          <button
                            key={p.id}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => selecionarPaciente(p)}
                            className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-50"
                          >
                            <Avatar nome={p.nome} size="xs" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-ink">
                                {p.nome}
                              </span>
                              <span className="block truncate text-xs text-muted">
                                {p.cpf}
                              </span>
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <Button
                  variant="secondary"
                  onClick={() => setCadastroAberto(true)}
                  className="shrink-0"
                  type="button"
                >
                  <UserPlus size={15} />
                  Cadastrar novo
                </Button>
              </div>
            )}
          </Field>

          {/* Data e horário */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Data" required>
              <Input
                type="date"
                value={data}
                min={edicao ? undefined : todayISO()}
                onChange={(e) => {
                  setData(e.target.value);
                  setHorario("");
                  setErro(null);
                }}
              />
            </Field>
            <Field label="Horário" required>
              <Select
                value={horario}
                onChange={(e) => {
                  setHorario(e.target.value);
                  setErro(null);
                }}
              >
                <option value="">Selecione</option>
                {SLOTS.map((s) => {
                  const ocupado = ocupados.has(s);
                  const passado = ehHoje && s < agora;
                  return (
                    <option key={s} value={s} disabled={ocupado || passado}>
                      {s}
                      {ocupado ? " — ocupado" : passado ? " — indisponível" : ""}
                    </option>
                  );
                })}
              </Select>
            </Field>
          </div>

          {/* Tipo e convênio */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Tipo de Consulta" required>
              <Select
                value={tipo}
                onChange={(e) => setTipo(e.target.value as typeof tipo)}
              >
                {TIPOS_CONSULTA.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Convênio" required>
              <Select
                value={convenio}
                onChange={(e) => setConvenio(e.target.value as typeof convenio)}
              >
                {CONVENIOS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          {/* Valor */}
          <Field label="Valor (R$)">
            <Input
              type="number"
              min={0}
              step={10}
              icon={<span className="text-xs font-semibold">R$</span>}
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
            />
          </Field>

          {/* Observações */}
          <Field label="Observações (Opcional)">
            <Textarea
              rows={3}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Adicione detalhes sobre o agendamento..."
            />
          </Field>

          {erro && !erroPaciente && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-status-cancelado">
              {erro}
            </p>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={salvar}>
            <Check size={16} />
            {edicao ? "Salvar Alterações" : "Salvar Agendamento"}
          </Button>
        </footer>
      </Modal>

      {cadastroAberto && (
        <NewPatientModal
          onClose={() => setCadastroAberto(false)}
          onCreated={(p) => {
            selecionarPaciente(p);
            toast(`Paciente ${p.nome} cadastrado.`, "sucesso");
          }}
        />
      )}
    </>
  );
}
