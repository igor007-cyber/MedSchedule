"use client";
// ===================================================================
// MedSchedule — Orquestração de UI: modais globais e toasts
// Centraliza todos os modais para que qualquer tela possa abri-los.
// ===================================================================
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useApp } from "./store";
import { cn } from "./utils";
import { AppointmentFormModal } from "@/app/src/components/modals/AppointmentFormModal";
import { CancelModal } from "@/app/src/components/modals/CancelModal";
import { NewPatientModal } from "@/app/src/components/modals/NewPatientModal";
import { AppointmentDetailPanel } from "@/app/src/components/modals/AppointmentDetailPanel";

type ToastTipo = "sucesso" | "erro" | "info";
interface Toast {
  id: number;
  msg: string;
  tipo: ToastTipo;
}

type Prefill = { data?: string; pacienteId?: string };

type ModalEstado =
  | { tipo: "nenhum" }
  | { tipo: "nova"; prefill?: Prefill }
  | { tipo: "editar"; consultaId: string }
  | { tipo: "cancelar"; consultaId: string }
  | { tipo: "detalhe"; consultaId: string }
  | { tipo: "paciente" };

interface UIContextValue {
  novaConsulta: (prefill?: Prefill) => void;
  editarConsulta: (consultaId: string) => void;
  cancelarConsulta: (consultaId: string) => void;
  verConsulta: (consultaId: string) => void;
  novoPaciente: () => void;
  fechar: () => void;
  toast: (msg: string, tipo?: ToastTipo) => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const { consultas, getConsulta } = useApp();
  const [modal, setModal] = useState<ModalEstado>({ tipo: "nenhum" });
  const [toasts, setToasts] = useState<Toast[]>([]);

  const fechar = useCallback(() => setModal({ tipo: "nenhum" }), []);

  const toast = useCallback((msg: string, tipo: ToastTipo = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, tipo }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  }, []);

  const valor = useMemo<UIContextValue>(
    () => ({
      novaConsulta: (prefill) => setModal({ tipo: "nova", prefill }),
      editarConsulta: (consultaId) => setModal({ tipo: "editar", consultaId }),
      cancelarConsulta: (consultaId) =>
        setModal({ tipo: "cancelar", consultaId }),
      verConsulta: (consultaId) => setModal({ tipo: "detalhe", consultaId }),
      novoPaciente: () => setModal({ tipo: "paciente" }),
      fechar,
      toast,
    }),
    [fechar, toast],
  );

  const consultaEditar =
    modal.tipo === "editar"
      ? consultas.find((c) => c.id === modal.consultaId)
      : undefined;
  const consultaCancelar =
    modal.tipo === "cancelar" ? getConsulta(modal.consultaId) : undefined;

  return (
    <UIContext.Provider value={valor}>
      {children}

      {/* ---- Modais globais ---- */}
      {modal.tipo === "nova" && (
        <AppointmentFormModal prefill={modal.prefill} onClose={fechar} />
      )}
      {modal.tipo === "editar" && consultaEditar && (
        <AppointmentFormModal consulta={consultaEditar} onClose={fechar} />
      )}
      {modal.tipo === "cancelar" && consultaCancelar && (
        <CancelModal consulta={consultaCancelar} onClose={fechar} />
      )}
      {modal.tipo === "detalhe" && (
        <AppointmentDetailPanel
          consultaId={modal.consultaId}
          onClose={fechar}
        />
      )}
      {modal.tipo === "paciente" && (
        <NewPatientModal
          onClose={fechar}
          onCreated={(p) => toast(`Paciente ${p.nome} cadastrado.`, "sucesso")}
        />
      )}

      {/* ---- Toasts ---- */}
      <div className="pointer-events-none fixed top-4 right-4 z-[60] flex w-80 flex-col gap-2">
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} />
        ))}
      </div>
    </UIContext.Provider>
  );
}

function ToastCard({ toast }: { toast: Toast }) {
  const estilos: Record<ToastTipo, { cor: string; icone: React.ReactNode }> = {
    sucesso: {
      cor: "border-l-emerald-500",
      icone: <CheckCircle2 size={18} className="text-emerald-500" />,
    },
    erro: {
      cor: "border-l-status-cancelado",
      icone: <XCircle size={18} className="text-status-cancelado" />,
    },
    info: {
      cor: "border-l-primary",
      icone: <Info size={18} className="text-primary" />,
    },
  };
  const e = estilos[toast.tipo];
  return (
    <div
      className={cn(
        "ms-pop pointer-events-auto flex items-center gap-2.5 rounded-xl border border-line border-l-4 bg-surface px-3.5 py-3 shadow-lg shadow-slate-900/10",
        e.cor,
      )}
    >
      {e.icone}
      <p className="flex-1 text-sm font-medium text-ink">{toast.msg}</p>
      <X size={14} className="text-slate-300" />
    </div>
  );
}

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI deve ser usado dentro de <UIProvider>.");
  return ctx;
}
