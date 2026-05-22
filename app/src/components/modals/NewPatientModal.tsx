"use client";
import { useState } from "react";
import { UserPlus, X } from "lucide-react";
import type { Paciente } from "@/app/src/lib/types";
import { useApp } from "@/app/src/lib/store";
import { formatCPF, formatTelefone } from "@/app/src/lib/utils";
import { Modal } from "@/app/src/components/ui/Modal";
import { Button } from "@/app/src/components/ui/Button";
import { Field, Input, Textarea } from "@/app/src/components/ui/Field";

interface NewPatientModalProps {
  onClose: () => void;
  /** Chamado após cadastrar — usado pelo fluxo de agendamento. */
  onCreated?: (paciente: Paciente) => void;
}

/** Cadastro de paciente — modal rápido, integra com o fluxo de agendamento. */
export function NewPatientModal({ onClose, onCreated }: NewPatientModalProps) {
  const { criarPaciente } = useApp();
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [nascimento, setNascimento] = useState("");
  const [email, setEmail] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});

  function salvar() {
    const e: Record<string, string> = {};
    if (!nome.trim()) e.nome = "Informe o nome completo.";
    if (cpf.replace(/\D/g, "").length !== 11) e.cpf = "CPF inválido.";
    if (telefone.replace(/\D/g, "").length < 10) e.telefone = "Telefone inválido.";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = "E-mail inválido.";
    setErros(e);
    if (Object.keys(e).length) return;

    const paciente = criarPaciente({
      nome: nome.trim(),
      cpf,
      telefone,
      nascimento,
      email: email.trim(),
      observacoes: observacoes.trim(),
    });
    onCreated?.(paciente);
    onClose();
  }

  return (
    <Modal onClose={onClose} size="lg">
      <header className="flex items-center justify-between border-b border-line px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
            <UserPlus size={18} />
          </span>
          <div>
            <h2 className="text-base font-bold text-ink">Novo Paciente</h2>
            <p className="text-xs text-muted">Cadastro rápido no sistema</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted hover:bg-slate-100 hover:text-ink"
          aria-label="Fechar"
        >
          <X size={18} />
        </button>
      </header>

      <div className="grid grid-cols-1 gap-4 px-6 py-5 sm:grid-cols-2">
        <Field label="Nome completo" required error={erros.nome} className="sm:col-span-2">
          <Input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome do paciente"
            invalid={!!erros.nome}
            autoFocus
          />
        </Field>

        <Field label="CPF" required error={erros.cpf}>
          <Input
            value={cpf}
            onChange={(e) => setCpf(formatCPF(e.target.value))}
            placeholder="000.000.000-00"
            inputMode="numeric"
            invalid={!!erros.cpf}
          />
        </Field>

        <Field label="Telefone" required error={erros.telefone}>
          <Input
            value={telefone}
            onChange={(e) => setTelefone(formatTelefone(e.target.value))}
            placeholder="(00) 00000-0000"
            inputMode="tel"
            invalid={!!erros.telefone}
          />
        </Field>

        <Field label="Data de nascimento">
          <Input
            type="date"
            value={nascimento}
            onChange={(e) => setNascimento(e.target.value)}
          />
        </Field>

        <Field label="E-mail" error={erros.email}>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="paciente@email.com"
            invalid={!!erros.email}
          />
        </Field>

        <Field label="Observações" className="sm:col-span-2">
          <Textarea
            rows={3}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Informações adicionais sobre o paciente..."
          />
        </Field>
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button onClick={salvar}>Salvar Paciente</Button>
      </footer>
    </Modal>
  );
}
