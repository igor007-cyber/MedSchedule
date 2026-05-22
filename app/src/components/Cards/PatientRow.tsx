"use client";
import { CalendarDays, Mail, Phone } from "lucide-react";
import type { Paciente } from "@/app/src/lib/types";
import { formatTelefone, idade } from "@/app/src/lib/utils";
import { Avatar } from "@/app/src/components/ui/Avatar";

interface PatientRowProps {
  paciente: Paciente;
  consultas: number;
  onClick?: () => void;
}

/** Linha de paciente — usada na tela de Pacientes. */
export function PatientRow({ paciente, consultas, onClick }: PatientRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-xl border border-line bg-surface p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md hover:shadow-slate-900/5"
    >
      <Avatar nome={paciente.nome} size="md" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">
          {paciente.nome}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Phone size={12} /> {formatTelefone(paciente.telefone)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Mail size={12} /> {paciente.email || "—"}
          </span>
        </div>
      </div>

      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-sm font-semibold text-ink">{idade(paciente.nascimento)} anos</p>
        <p className="inline-flex items-center gap-1 text-xs text-muted">
          <CalendarDays size={12} /> {consultas} consulta{consultas === 1 ? "" : "s"}
        </p>
      </div>
    </button>
  );
}
