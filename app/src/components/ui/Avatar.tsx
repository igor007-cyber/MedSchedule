import { cn, iniciais } from "@/app/src/lib/utils";

const PALETA = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-800",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
  "bg-teal-100 text-teal-700",
];

const TAMANHOS: Record<string, string> = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-base",
};

interface AvatarProps {
  nome: string;
  size?: keyof typeof TAMANHOS;
  className?: string;
}

/** Avatar com iniciais — cor derivada do nome (consistente entre telas). */
export function Avatar({ nome, size = "md", className }: AvatarProps) {
  const hash = [...nome].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cor = PALETA[hash % PALETA.length];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold select-none",
        TAMANHOS[size],
        cor,
        className,
      )}
      aria-hidden
    >
      {iniciais(nome)}
    </span>
  );
}
