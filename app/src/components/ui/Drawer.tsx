"use client";
import { useEffect } from "react";
import { cn } from "@/app/src/lib/utils";

interface DrawerProps {
  onClose: () => void;
  /** Largura máxima do painel. */
  width?: string;
  className?: string;
  children: React.ReactNode;
}

/** Painel deslizante à direita — usado no Detalhe da Consulta. */
export function Drawer({
  onClose,
  width = "max-w-[460px]",
  className,
  children,
}: DrawerProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflowAnterior;
    };
  }, [onClose]);

  return (
    <div
      className="ms-fade fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <aside
        className={cn(
          "ms-slide-in flex h-full w-full flex-col bg-canvas shadow-2xl",
          width,
          className,
        )}
      >
        {children}
      </aside>
    </div>
  );
}
