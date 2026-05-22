"use client";
import { useEffect, useRef, useState } from "react";
import {
  Bold,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Italic,
  List,
  Mail,
  Paperclip,
  Pencil,
  Phone,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import {
  agoraHHMM,
  ehFinal,
  formatBR,
  formatBRL,
  formatDataHora,
  formatMedia,
  idade,
  proximoStatus,
  somarMinutos,
  STATUS_CONFIG,
} from "@/app/src/lib/utils";
import { Drawer } from "@/app/src/components/ui/Drawer";
import { Button } from "@/app/src/components/ui/Button";
import { StatusBadge } from "@/app/src/components/ui/StatusBadge";
import { Avatar } from "@/app/src/components/ui/Avatar";

const MODELOS: { titulo: string; texto: string }[] = [
  {
    titulo: "Estrutura SOAP",
    texto:
      "Queixa principal:\n\nExame físico:\n\nConduta:\n\nRetorno sugerido:",
  },
  {
    titulo: "Retorno de rotina",
    texto:
      "Paciente compareceu para retorno. Evolução favorável, sem novas queixas. Mantida conduta anterior.",
  },
  {
    titulo: "Sinais vitais",
    texto: "Sinais vitais: PA ___/___ mmHg · FC ___ bpm · Temp ___°C · SpO2 ___%",
  },
];

interface AppointmentDetailPanelProps {
  consultaId: string;
  onClose: () => void;
}

/** Detalhe da Consulta — informações, anotação clínica e histórico. */
export function AppointmentDetailPanel({
  consultaId,
  onClose,
}: AppointmentDetailPanelProps) {
  const { getConsulta, avancarStatus, marcarRealizada, salvarAnotacao } =
    useApp();
  const { editarConsulta, cancelarConsulta, toast } = useUI();
  const consulta = getConsulta(consultaId);

  const [nota, setNota] = useState(consulta?.anotacaoClinica ?? "");
  const [salvoEm, setSalvoEm] = useState<string | null>(null);
  const [modelosAbertos, setModelosAbertos] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);

  // Fecha o painel se a consulta deixar de existir.
  useEffect(() => {
    if (!consulta) onClose();
  }, [consulta, onClose]);

  // Autosave da anotação clínica (sem registrar no histórico).
  useEffect(() => {
    if (!consulta || nota === consulta.anotacaoClinica) return;
    const t = setTimeout(() => {
      salvarAnotacao(consulta.id, nota);
      setSalvoEm(agoraHHMM());
    }, 1000);
    return () => clearTimeout(t);
  }, [nota, consulta, salvarAnotacao]);

  if (!consulta) return null;

  const final = ehFinal(consulta.status);
  const proximo = proximoStatus(consulta.status);

  function aplicarMarca(marca: string) {
    const ta = taRef.current;
    if (!ta) return;
    const ini = ta.selectionStart;
    const fim = ta.selectionEnd;
    const sel = nota.slice(ini, fim) || "texto";
    setNota(nota.slice(0, ini) + marca + sel + marca + nota.slice(fim));
    requestAnimationFrame(() => ta.focus());
  }

  function inserirLista() {
    const ta = taRef.current;
    if (!ta) return;
    const pos = ta.selectionStart;
    setNota(nota.slice(0, pos) + "\n• " + nota.slice(pos));
    requestAnimationFrame(() => ta.focus());
  }

  function aplicarModelo(texto: string) {
    setNota((atual) => (atual.trim() ? `${atual}\n\n${texto}` : texto));
    setModelosAbertos(false);
  }

  function salvarManual() {
    salvarAnotacao(consulta!.id, nota, true);
    setSalvoEm(agoraHHMM());
    toast("Anotação clínica salva.", "sucesso");
  }

  return (
    <Drawer onClose={onClose} width="max-w-[480px]">
      {/* Cabeçalho */}
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-slate-100 hover:text-ink"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
          <h2 className="text-sm font-bold text-ink">Detalhe do Agendamento</h2>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => toast("Lembrete enviado ao paciente.", "sucesso")}
            className="rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-primary"
            aria-label="Enviar lembrete"
          >
            <Mail size={16} />
          </button>
          <button
            onClick={() => !final && cancelarConsulta(consulta.id)}
            disabled={final}
            className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-status-cancelado disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted"
            aria-label="Cancelar consulta"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {/* Cartão do paciente */}
        <section className="rounded-card border border-line bg-surface p-4">
          <div className="flex items-center gap-3">
            <Avatar nome={consulta.paciente.nome} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-base font-bold text-ink">
                  {consulta.paciente.nome}
                </p>
                <StatusBadge status={consulta.status} dot />
              </div>
              <p className="mt-0.5 text-xs text-muted">
                {idade(consulta.paciente.nascimento)} anos ·{" "}
                {formatBR(consulta.paciente.nascimento)}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                <Phone size={12} /> {consulta.paciente.telefone}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-3">
            <InfoItem rotulo="Data e hora">
              {formatMedia(consulta.data)}
              <span className="mt-0.5 block font-normal text-muted">
                {consulta.horario} – {somarMinutos(consulta.horario, consulta.duracao)} ({consulta.duracao} min)
              </span>
            </InfoItem>
            <InfoItem rotulo="Tipo de consulta">{consulta.tipo}</InfoItem>
            <InfoItem rotulo="Convênio / pagamento">
              {consulta.convenio}
            </InfoItem>
            <InfoItem rotulo="Valor">{formatBRL(consulta.valor)}</InfoItem>
          </div>

          {consulta.observacoes && (
            <div className="mt-3 border-t border-line pt-3">
              <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
                Observações do agendamento
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                {consulta.observacoes}
              </p>
            </div>
          )}

          {consulta.status === "cancelado" && consulta.motivoCancelamento && (
            <div className="mt-3 rounded-lg bg-red-50 px-3 py-2">
              <p className="text-[10px] font-semibold tracking-wide text-status-cancelado uppercase">
                Motivo do cancelamento
              </p>
              <p className="mt-0.5 text-sm text-red-700">
                {consulta.motivoCancelamento}
              </p>
            </div>
          )}
        </section>

        {/* Anotação clínica */}
        <section className="rounded-card border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink">
              <FileText size={15} className="text-primary" />
              Anotação Clínica
            </h3>
            <span className="text-[11px] text-muted">
              {salvoEm ? `Autosave ${salvoEm}` : "Autosave ativo"}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-1 rounded-lg border border-line bg-canvas p-1">
            <ToolbarBtn onClick={() => aplicarMarca("**")} label="Negrito">
              <Bold size={14} />
            </ToolbarBtn>
            <ToolbarBtn onClick={() => aplicarMarca("_")} label="Itálico">
              <Italic size={14} />
            </ToolbarBtn>
            <ToolbarBtn onClick={inserirLista} label="Lista">
              <List size={14} />
            </ToolbarBtn>
            <span className="mx-0.5 h-4 w-px bg-line" />
            <ToolbarBtn
              onClick={() => toast("Anexos disponíveis em breve.", "info")}
              label="Anexar"
            >
              <Paperclip size={14} />
            </ToolbarBtn>
          </div>

          <textarea
            ref={taRef}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            rows={7}
            placeholder="Registre a evolução, o exame físico e a conduta da consulta..."
            className="mt-2 w-full resize-none rounded-lg border border-line bg-surface px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
          />

          <div className="mt-2 flex items-center justify-between">
            <div className="relative">
              <button
                onClick={() => setModelosAbertos((v) => !v)}
                className="text-xs font-medium text-primary hover:underline"
              >
                Modelos de Texto
              </button>
              {modelosAbertos && (
                <div className="absolute bottom-7 left-0 z-10 w-60 overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
                  {MODELOS.map((m) => (
                    <button
                      key={m.titulo}
                      onClick={() => aplicarModelo(m.texto)}
                      className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-slate-50"
                    >
                      {m.titulo}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button size="sm" onClick={salvarManual}>
              <Save size={14} />
              Salvar
            </Button>
          </div>
        </section>

        {/* Histórico */}
        <section className="rounded-card border border-line bg-surface p-4">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <Clock3 size={15} className="text-primary" />
            Histórico da Consulta
          </h3>
          <ol className="mt-3 space-y-3">
            {[...consulta.historico].reverse().map((h, i) => (
              <li key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                  {i < consulta.historico.length - 1 && (
                    <span className="w-px flex-1 bg-line" />
                  )}
                </div>
                <div className="-mt-0.5 pb-1">
                  <p className="text-sm text-ink">{h.acao}</p>
                  <p className="text-xs text-muted">{formatDataHora(h.data)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Rodapé de ações */}
      <footer className="space-y-2 border-t border-line bg-surface p-4">
        {final && (
          <p className="text-center text-xs text-muted">
            Consulta {STATUS_CONFIG[consulta.status].label.toLowerCase()} — os
            dados não podem mais ser alterados.
          </p>
        )}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            disabled={final}
            onClick={() => editarConsulta(consulta.id)}
          >
            <Pencil size={14} />
            Editar Detalhes
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            disabled={final || !proximo}
            onClick={() => {
              avancarStatus(consulta.id);
              if (proximo)
                toast(
                  `Status: ${STATUS_CONFIG[proximo].label}.`,
                  "info",
                );
            }}
          >
            Avançar Status
            <ChevronRight size={14} />
          </Button>
          <Button
            size="sm"
            className="flex-1"
            disabled={final}
            onClick={() => {
              marcarRealizada(consulta.id);
              toast("Consulta marcada como realizada.", "sucesso");
            }}
          >
            <CheckCircle2 size={14} />
            Realizado
          </Button>
        </div>
      </footer>
    </Drawer>
  );
}

function InfoItem({
  rotulo,
  children,
}: {
  rotulo: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-[10px] font-semibold tracking-wide text-muted uppercase">
        {rotulo}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-ink">{children}</p>
    </div>
  );
}

function ToolbarBtn({
  onClick,
  label,
  children,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="rounded-md p-1.5 text-muted hover:bg-white hover:text-ink"
    >
      {children}
    </button>
  );
}
