"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Clock,
  LogOut,
  Settings,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { useApp } from "@/app/src/lib/store";
import { useUI } from "@/app/src/lib/ui";
import {
  cn,
  HORA_ABERTURA,
  HORA_FECHAMENTO,
  SLOT_MINUTOS,
} from "@/app/src/lib/utils";
import { Topbar } from "@/app/src/components/layout/Topbar";
import { Button } from "@/app/src/components/ui/Button";
import { Avatar } from "@/app/src/components/ui/Avatar";

/** Tela de Configurações — perfil, clínica e preferências. */
export function ConfiguracoesScreen() {
  const router = useRouter();
  const { sessao, clinica, sair } = useApp();
  const { toast } = useUI();

  const [prefs, setPrefs] = useState({
    notificacoes: true,
    lembretes: true,
    confirmacao: false,
  });

  function alternar(chave: keyof typeof prefs) {
    setPrefs((p) => {
      const novo = { ...p, [chave]: !p[chave] };
      toast("Preferência atualizada.", "sucesso");
      return novo;
    });
  }

  return (
    <>
      <Topbar title="Configurações" icon={<Settings size={20} />} />

      <div className="flex-1 space-y-4 p-4 sm:p-5">
        {/* Perfil */}
        <Secao icone={<UserCog size={16} />} titulo="Perfil do profissional">
          <div className="flex items-center gap-3">
            <Avatar nome={sessao?.nome ?? "Profissional"} size="lg" />
            <div>
              <p className="text-sm font-bold text-ink">
                {sessao?.nome ?? "Profissional"}
              </p>
              <p className="text-xs text-muted">{sessao?.email ?? "—"}</p>
            </div>
          </div>
        </Secao>

        {/* Clínica */}
        <Secao icone={<Building2 size={16} />} titulo="Dados da clínica">
          <Dado rotulo="Nome da clínica" valor={clinica} />
          <Dado rotulo="Plano" valor="Premium" />
        </Secao>

        {/* Funcionamento */}
        <Secao
          icone={<Clock size={16} />}
          titulo="Funcionamento da agenda"
        >
          <Dado
            rotulo="Horário de atendimento"
            valor={`${String(HORA_ABERTURA).padStart(2, "0")}:00 às ${HORA_FECHAMENTO}:00`}
          />
          <Dado
            rotulo="Intervalo entre consultas"
            valor={`${SLOT_MINUTOS} minutos`}
          />
        </Secao>

        {/* Preferências */}
        <Secao icone={<Bell size={16} />} titulo="Preferências de notificação">
          <Toggle
            rotulo="Notificações por e-mail"
            descricao="Receba um resumo diário da agenda."
            ativo={prefs.notificacoes}
            onChange={() => alternar("notificacoes")}
          />
          <Toggle
            rotulo="Lembretes automáticos"
            descricao="Envie lembretes aos pacientes antes da consulta."
            ativo={prefs.lembretes}
            onChange={() => alternar("lembretes")}
          />
          <Toggle
            rotulo="Confirmação automática"
            descricao="Confirme agendamentos sem ação manual."
            ativo={prefs.confirmacao}
            onChange={() => alternar("confirmacao")}
          />
        </Secao>

        {/* Sistema */}
        <Secao icone={<ShieldCheck size={16} />} titulo="Sobre o sistema">
          <Dado rotulo="MedSchedule" valor="Versão 1.0 (MVP)" />
          <div className="pt-1">
            <Button
              variant="outline"
              onClick={() => {
                sair();
                router.push("/login");
              }}
              className="text-status-cancelado"
            >
              <LogOut size={15} />
              Sair da conta
            </Button>
          </div>
        </Secao>
      </div>
    </>
  );
}

function Secao({
  icone,
  titulo,
  children,
}: {
  icone: React.ReactNode;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <section className="max-w-2xl rounded-card border border-line bg-surface p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
        <span className="text-primary">{icone}</span>
        {titulo}
      </h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function Dado({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex items-center justify-between border-b border-line pb-2 last:border-0 last:pb-0">
      <span className="text-sm text-muted">{rotulo}</span>
      <span className="text-sm font-semibold text-ink">{valor}</span>
    </div>
  );
}

function Toggle({
  rotulo,
  descricao,
  ativo,
  onChange,
}: {
  rotulo: string;
  descricao: string;
  ativo: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-ink">{rotulo}</p>
        <p className="text-xs text-muted">{descricao}</p>
      </div>
      <button
        role="switch"
        aria-checked={ativo}
        onClick={onChange}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          ativo ? "bg-primary" : "bg-slate-300",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform",
            ativo ? "translate-x-[22px]" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}
