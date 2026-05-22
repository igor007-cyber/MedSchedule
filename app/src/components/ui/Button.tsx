import { cn } from "@/app/src/lib/utils";

type Variante = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Tamanho = "sm" | "md" | "lg";

const VARIANTES: Record<Variante, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-600 shadow-sm shadow-primary/30",
  secondary:
    "bg-primary-50 text-primary-700 hover:bg-primary-100",
  ghost: "text-muted hover:bg-slate-100 hover:text-ink",
  danger: "bg-status-cancelado text-white hover:bg-red-700 shadow-sm shadow-red-500/25",
  outline:
    "border border-line bg-surface text-ink hover:bg-slate-50",
};

const TAMANHOS: Record<Tamanho, string> = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-xl",
  lg: "h-11 px-5 text-sm gap-2 rounded-xl",
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variante;
  size?: Tamanho;
  block?: boolean;
}

/** Botão padrão do sistema — mantém o visual SaaS consistente. */
export function Button({
  variant = "primary",
  size = "md",
  block = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        VARIANTES[variant],
        TAMANHOS[size],
        block && "w-full",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
