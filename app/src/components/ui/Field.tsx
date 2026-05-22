import { ChevronDown } from "lucide-react";
import { cn } from "@/app/src/lib/utils";

/* ---- Wrapper rótulo + campo ---- */
interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Cor do rótulo — "tertiary" reproduz o estilo da tela de login. */
  tone?: "default" | "tertiary";
  className?: string;
  children: React.ReactNode;
}

export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  tone = "default",
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className={cn(
          "text-[13px] font-semibold",
          tone === "tertiary" ? "text-tertiary" : "text-ink",
        )}
      >
        {label}
        {required && <span className="text-status-cancelado"> *</span>}
      </label>
      {children}
      {error ? (
        <span className="text-xs text-status-cancelado">{error}</span>
      ) : hint ? (
        <span className="text-xs text-muted">{hint}</span>
      ) : null}
    </div>
  );
}

/* ---- Estilo base compartilhado ---- */
const BASE =
  "w-full rounded-xl border bg-surface text-sm text-ink transition-colors " +
  "placeholder:text-slate-400 focus:outline-none focus:border-primary " +
  "focus:ring-4 focus:ring-primary/10 disabled:bg-slate-50 disabled:text-muted";

/* ---- Input ---- */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  invalid?: boolean;
}

export function Input({ icon, invalid, className, ...props }: InputProps) {
  return (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400">
          {icon}
        </span>
      )}
      <input
        className={cn(
          BASE,
          "h-11",
          icon ? "pl-10 pr-3" : "px-3",
          invalid && "border-status-cancelado focus:border-status-cancelado",
          !invalid && "border-line",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/* ---- Select ---- */
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ invalid, className, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={cn(
          BASE,
          "h-11 cursor-pointer appearance-none px-3 pr-9",
          invalid ? "border-status-cancelado" : "border-line",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}

/* ---- Textarea ---- */
interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ invalid, className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        BASE,
        "resize-none px-3 py-2.5 leading-relaxed",
        invalid ? "border-status-cancelado" : "border-line",
        className,
      )}
      {...props}
    />
  );
}
