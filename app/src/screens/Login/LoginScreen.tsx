"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BriefcaseMedical,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { Field, Input } from "@/app/src/components/ui/Field";
import { Button } from "@/app/src/components/ui/Button";

/** Tela de Login — autenticação no sistema. */
export function LoginScreen() {
  const router = useRouter();
  const { entrar, hidratado, sessao } = useApp();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Já autenticado: segue direto para o sistema.
  useEffect(() => {
    if (hidratado && sessao) router.replace("/dashboard");
  }, [hidratado, sessao, router]);

  async function submeter(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErro("Informe um e-mail válido.");
      return;
    }
    if (senha.length < 6) {
      setErro("A senha deve ter ao menos 6 caracteres.");
      return;
    }
    setErro(null);
    setEnviando(true);
    const res = await entrar(email, senha);
    if (res.ok) {
      router.push("/dashboard");
    } else {
      setErro(res.erro ?? "Não foi possível entrar.");
      setEnviando(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary-50 via-canvas to-tertiary-50 px-4">
      {/* Detalhes decorativos */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-tertiary/10 blur-3xl" />

      <div className="ms-pop w-full max-w-sm overflow-hidden rounded-2xl bg-surface shadow-2xl shadow-slate-900/10">
        {/* Faixa de marca */}
        <div className="h-1.5 bg-gradient-to-r from-primary to-secondary" />

        <div className="px-7 py-8">
          {/* Logo */}
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/30">
              <BriefcaseMedical size={24} />
            </span>
            <h1 className="mt-3 text-xl font-bold text-ink">MedSchedule</h1>
            <h2 className="mt-3 text-base font-bold text-primary">
              Bem-vindo de volta
            </h2>
            <p className="mt-0.5 text-sm text-tertiary">
              Entre na sua conta para gerenciar sua agenda
            </p>
          </div>

          {/* Formulário */}
          <form onSubmit={submeter} className="mt-6 space-y-4">
            <Field label="E-mail" htmlFor="email" tone="tertiary">
              <Input
                id="email"
                type="email"
                icon={<Mail size={15} />}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doutor@clinica.com.br"
                autoComplete="email"
              />
            </Field>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="senha"
                  className="text-[13px] font-semibold text-tertiary"
                >
                  Senha
                </label>
                <button
                  type="button"
                  onClick={() => setErro("Recuperação de senha indisponível na demonstração.")}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Esqueceu a senha?
                </button>
              </div>
              <div className="relative">
                <Lock
                  size={15}
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="senha"
                  type={verSenha ? "text" : "password"}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="h-11 w-full rounded-xl border border-line bg-surface px-10 text-sm text-ink placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setVerSenha((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-ink"
                  aria-label={verSenha ? "Ocultar senha" : "Mostrar senha"}
                >
                  {verSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {erro && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-status-cancelado">
                {erro}
              </p>
            )}

            <Button type="submit" block size="lg" disabled={enviando}>
              {enviando ? "Entrando…" : "Entrar"}
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-muted">
            Não tem uma conta?{" "}
            <Link
              href="/cadastro"
              className="font-semibold text-primary hover:underline"
            >
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
