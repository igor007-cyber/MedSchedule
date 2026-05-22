import { cn } from "@/app/src/lib/utils";

type Tom = "total" | "confirmado" | "aguardando" | "realizado";

const TONS: Record<Tom, { caixa: string; rotulo: string; numero: string }> = {
  total: {
    caixa: "bg-primary-50 border-primary-100",
    rotulo: "text-primary-700",
    numero: "text-primary-700",
  },
  confirmado: {
    caixa: "bg-emerald-50 border-emerald-100",
    rotulo: "text-emerald-700",
    numero: "text-emerald-700",
  },
  aguardando: {
    caixa: "bg-tertiary-50 border-tertiary-100",
    rotulo: "text-tertiary",
    numero: "text-tertiary",
  },
  realizado: {
    caixa: "bg-blue-50 border-blue-100",
    rotulo: "text-blue-700",
    numero: "text-blue-700",
  },
};

interface SummaryCardProps {
  rotulo: string;
  valor: number | string;
  tom: Tom;
  icone?: React.ReactNode;
}

/** Indicador rápido do "Resumo do dia". */
export function SummaryCard({ rotulo, valor, tom, icone }: SummaryCardProps) {
  const c = TONS[tom];
  return (
    <div className={cn("rounded-xl border p-3.5", c.caixa)}>
      <div className="flex items-center justify-between">
        <span className={cn("text-xs font-semibold", c.rotulo)}>{rotulo}</span>
        {icone && <span className={c.rotulo}>{icone}</span>}
      </div>
      <p className={cn("mt-1 text-2xl font-bold tabular-nums", c.numero)}>
        {valor}
      </p>
    </div>
  );
}
