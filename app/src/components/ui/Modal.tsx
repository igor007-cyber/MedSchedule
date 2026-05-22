"use client";
import { useEffect } from "react";
import { cn } from "@/app/src/lib/utils";

const LARGURAS: Record<string, string> = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-2xl",
};

interface ModalProps {
  onClose: () => void;
  size?: keyof typeof LARGURAS;
  /** Permite fechar clicando fora / com Esc. Padrão: true. */
  dismissible?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Diálogo centralizado com overlay — base de todos os modais do sistema. */
export function Modal({
  onClose,
  size = "md",
  dismissible = true,
  className,
  children,
}: ModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissible) onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflowAnterior;
    };
  }, [onClose, dismissible]);

  return (
    <div
      className="ms-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={cn(
          "ms-pop relative w-full rounded-2xl bg-surface shadow-2xl shadow-slate-900/20",
          LARGURAS[size],
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
