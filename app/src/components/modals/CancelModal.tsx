"use client";
import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import type { ConsultaComPaciente } from "@/app/src/lib/types";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import { Modal } from "@/app/src/components/ui/Modal";
import { Button } from "@/app/src/components/ui/Button";
import { Textarea } from "@/app/src/components/ui/Field";

const LIMITE = 200;

interface CancelModalProps {
  consulta: ConsultaComPaciente;
  onClose: () => void;
}

/** Modal de Cancelamento — exige o motivo, que é registrado no histórico. */
export function CancelModal({ consulta, onClose }: CancelModalProps) {
  const { cancelarConsulta } = useApp();
  const { toast } = useUI();
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState(false);

  function confirmar() {
    if (!motivo.trim()) {
      setErro(true);
      return;
    }
    cancelarConsulta(consulta.id, motivo.trim());
    toast("Consulta cancelada.", "erro");
    onClose();
  }

  return (
    <Modal onClose={onClose} size="sm">
      <div className="px-6 py-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
          <AlertTriangle className="text-status-cancelado" size={24} />
        </span>
        <h2 className="mt-3 text-lg font-bold text-ink">Cancelar Consulta</h2>
        <p className="mt-1 text-sm text-muted">
          Esta ação removerá o agendamento do calendário do paciente e do
          profissional.
        </p>

        <div className="mt-5 text-left">
          <label className="text-[13px] font-semibold text-ink">
            Motivo do cancelamento <span className="text-status-cancelado">*</span>
          </label>
          <Textarea
            rows={3}
            className="mt-1.5"
            maxLength={LIMITE}
            value={motivo}
            invalid={erro}
            onChange={(e) => {
              setMotivo(e.target.value);
              setErro(false);
            }}
            placeholder="Descreva brevemente o motivo para registro no histórico..."
            autoFocus
          />
          <div className="mt-1 flex items-center justify-between">
            <span className="text-xs text-status-cancelado">
              {erro ? "Informe o motivo do cancelamento." : ""}
            </span>
            <span className="text-xs text-muted">
              {motivo.length}/{LIMITE}
            </span>
          </div>
        </div>
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">
        <Button variant="ghost" onClick={onClose}>
          Voltar
        </Button>
        <Button variant="danger" onClick={confirmar}>
          Confirmar cancelamento
        </Button>
      </footer>
    </Modal>
  );
}
