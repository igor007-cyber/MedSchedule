import Link from "next/link";
import { ArrowLeft, CalendarX2 } from "lucide-react";

/** Tela 404 — páginas inexistentes. */
export function NotFoundScreen() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-canvas to-tertiary-50 px-4 py-12">
      <div className="ms-pop flex w-full max-w-md flex-col items-center text-center">
        {/* Ilustração */}
        <div className="relative flex h-52 w-full items-center justify-center">
          <span className="absolute text-[150px] leading-none font-black text-primary/10 select-none">
            404
          </span>
          <div className="relative flex h-36 w-36 flex-col items-center justify-center gap-2 rounded-3xl bg-gradient-to-br from-primary to-secondary shadow-xl shadow-primary/30">
            <CalendarX2 size={48} className="text-white/90" />
            <span className="rounded-md bg-white/20 px-2.5 py-0.5 text-sm font-bold text-white">
              404
            </span>
            <span className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-tertiary" />
            <span className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full bg-white/40" />
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-ink">
          Página não encontrada
        </h1>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
          A consulta ou página que você está procurando parece não existir ou
          foi movida. Verifique o endereço ou retorne ao início.
        </p>

        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white shadow-sm shadow-primary/30 transition-colors hover:bg-primary-600"
        >
          <ArrowLeft size={17} />
          Voltar para agenda
        </Link>
      </div>
    </main>
  );
}
