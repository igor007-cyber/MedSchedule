import type { Status } from "@/app/src/lib/types";
import { cn, STATUS_CONFIG } from "@/app/src/lib/utils";

interface StatusBadgeProps {
  status: Status;
  /** Mostra um ponto colorido antes do texto. */
  dot?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/** Pílula de status — usada em cards, listas e no detalhe da consulta. */
export function StatusBadge({
  status,
  dot = false,
  size = "sm",
  className,
}: StatusBadgeProps) {
  const info = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap",
        size === "sm" ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs",
        info.badge,
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", info.dot)} />}
      {info.label}
    </span>
  );
}
