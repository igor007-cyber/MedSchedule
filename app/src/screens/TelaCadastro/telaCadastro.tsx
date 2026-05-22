"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BriefcaseMedical,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MailCheck,
  User,
} from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { Field, Input } from "@/app/src/components/ui/Field";
import { Button } from "@/app/src/components/ui/Button";

/** Tela de Cadastro — cria a conta de acesso ao sistema (Supabase Auth). */
export function TelaCadastro() {
  const router = useRouter();
  const { cadastrar, hidratado, sessao } = useApp();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [confirmacao, setConfirmacao] = useState<string | null>(null);

  // Já autenticado: segue direto para o sistema.
  useEffect(() => {
    if (hidratado && sessao) router.replace("/dashboard");
  }, [hidratado, sessao, router]);

  async function submeter(e: React.FormEvent) {
    e.preventDefault();
    if (nome.trim().length < 3) {
      setErro("Informe seu nome completo.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErro("Informe um e-mail válido.");
      return;
    }
    if (senha.length < 6) {
      setErro("A senha deve ter ao menos 6 caracteres.");
      return;
    }
    if (senha !== confirmar) {
      setErro("As senhas não coincidem.");
      return;
    }
    setErro(null);
    setEnviando(true);
    const res = await cadastrar(nome, email, senha);
    if (!res.ok) {
      setErro(res.erro ?? "Não foi possível criar a conta.");
      setEnviando(false);
      return;
    }
    if (res.precisaConfirmar) {
      setConfirmacao(email.trim());
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary-50 via-canvas to-tertiary-50 px-4 py-10">
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-tertiary/10 blur-3xl" />

      <div className="ms-pop w-full max-w-sm overflow-hidden rounded-2xl bg-surface shadow-2xl shadow-slate-900/10">
        <div className="h-1.5 bg-gradient-to-r from-primary to-secondary" />

        {confirmacao ? (
          <ConfirmacaoEnviada email={confirmacao} />
        ) : (
          <div className="px-7 py-8">
            {/* Logo */}
            <div className="flex flex-col items-center text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/30">
                <BriefcaseMedical size={24} />
              </span>
              <h1 className="mt-3 text-xl font-bold text-ink">MedSchedule</h1>
              <h2 className="mt-3 text-base font-bold text-primary">
                Criar conta
              </h2>
              <p className="mt-0.5 text-sm text-tertiary">
                Cadastre-se para gerenciar a agenda da sua clínica
              </p>
            </div>

            {/* Formulário */}
            <form onSubmit={submeter} className="mt-6 space-y-4">
              <Field label="Nome completo" htmlFor="nome" tone="tertiary">
                <Input
                  id="nome"
                  icon={<User size={15} />}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Dra. Maria Souza"
                  autoComplete="name"
                />
              </Field>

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

              <CampoSenha
                id="senha"
                label="Senha"
                value={senha}
                onChange={setSenha}
                placeholder="Mínimo de 6 caracteres"
                autoComplete="new-password"
              />

              <CampoSenha
                id="confirmar"
                label="Confirmar senha"
                value={confirmar}
                onChange={setConfirmar}
                placeholder="Repita a senha"
                autoComplete="new-password"
              />

              {erro && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-status-cancelado">
                  {erro}
                </p>
              )}

              <Button type="submit" block size="lg" disabled={enviando}>
                {enviando ? "Criando conta…" : "Criar conta"}
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-muted">
              Já tem uma conta?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Entrar
              </Link>
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

/** Painel exibido quando o Supabase exige confirmação de e-mail. */
function ConfirmacaoEnviada({ email }: { email: string }) {
  return (
    <div className="px-7 py-9 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
        <MailCheck size={28} />
      </span>
      <h1 className="mt-4 text-lg font-bold text-ink">Cadastro realizado!</h1>
      <p className="mt-1.5 text-sm text-muted">
        Enviamos um link de confirmação para{" "}
        <span className="font-semibold text-ink">{email}</span>. Confirme o
        e-mail para acessar o sistema.
      </p>
      <p className="mt-3 rounded-lg bg-tertiary-50 px-3 py-2 text-xs text-tertiary">
        Dica: para entrar sem confirmar e-mail, desative “Confirm email” em
        Authentication → Providers no painel do Supabase.
      </p>
      <Link
        href="/login"
        className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white shadow-sm shadow-primary/30 transition-colors hover:bg-primary-600"
      >
        <ArrowLeft size={16} />
        Ir para o login
      </Link>
    </div>
  );
}

/** Campo de senha com botão para mostrar/ocultar. */
function CampoSenha({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  autoComplete: string;
}) {
  const [ver, setVer] = useState(false);
  return (
    <Field label={label} htmlFor={id} tone="tertiary">
      <div className="relative">
        <Lock
          size={15}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
        />
        <input
          id={id}
          type={ver ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="h-11 w-full rounded-xl border border-line bg-surface px-10 text-sm text-ink placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVer((v) => !v)}
          className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-ink"
          aria-label={ver ? "Ocultar senha" : "Mostrar senha"}
        >
          {ver ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </Field>
  );
}
