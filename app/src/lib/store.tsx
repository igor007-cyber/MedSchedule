"use client";
// ===================================================================
// MedSchedule — Store global (Supabase: autenticação + dados)
// As telas continuam usando uma API síncrona; a escrita é otimista
// (atualiza a tela na hora) e sincroniza com o Supabase em segundo plano.
// ===================================================================
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session } from "@supabase/supabase-js";
import type {
  Consulta,
  ConsultaComPaciente,
  Paciente,
  Status,
} from "./types";
import { supabase } from "./supabase";
import {
  paraAppointmentPayload,
  paraConsulta,
  paraPaciente,
  paraPatientPayload,
  type AppointmentRow,
  type HistoryRow,
  type PatientRow,
} from "./mappers";
import {
  agoraHHMM,
  ehFinal,
  jaPassou,
  proximoStatus,
  STATUS_CONFIG,
  toISO,
} from "./utils";

export interface Sessao {
  nome: string;
  email: string;
}

export type NovaConsultaInput = Pick<
  Consulta,
  | "pacienteId"
  | "data"
  | "horario"
  | "duracao"
  | "tipo"
  | "convenio"
  | "valor"
  | "observacoes"
>;

export type NovoPacienteInput = Omit<Paciente, "id" | "criadoEm">;

export interface Resultado {
  ok: boolean;
  erro?: string;
}

interface AppContextValue {
  hidratado: boolean;
  sessao: Sessao | null;
  clinica: string;
  /** Erro de comunicação com o Supabase (ex.: schema ausente). */
  erroConexao: string | null;
  pacientes: Paciente[];
  consultas: Consulta[];
  consultasDetalhadas: ConsultaComPaciente[];

  getPaciente: (id: string) => Paciente | undefined;
  getConsulta: (id: string) => ConsultaComPaciente | undefined;
  consultasDoDia: (dataISO: string) => ConsultaComPaciente[];
  horariosOcupados: (dataISO: string, ignorarId?: string) => string[];

  entrar: (email: string, senha: string) => Promise<Resultado>;
  /** Cria a conta. `precisaConfirmar` indica que falta confirmar o e-mail. */
  cadastrar: (
    nome: string,
    email: string,
    senha: string,
  ) => Promise<Resultado & { precisaConfirmar?: boolean }>;
  sair: () => void;
  recarregar: () => void;

  criarPaciente: (dados: NovoPacienteInput) => Paciente;
  atualizarPaciente: (id: string, dados: Partial<NovoPacienteInput>) => void;

  criarConsulta: (dados: NovaConsultaInput) => Resultado & { consulta?: Consulta };
  atualizarConsulta: (id: string, dados: NovaConsultaInput) => Resultado;
  avancarStatus: (id: string) => void;
  marcarRealizada: (id: string) => void;
  cancelarConsulta: (id: string, motivo: string) => void;
  salvarAnotacao: (id: string, texto: string, comHistorico?: boolean) => void;
  excluirConsulta: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function novoId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `id_${Date.now()}_${Math.random()}`;
}

function agoraDateTime(): string {
  return `${toISO(new Date())}T${agoraHHMM()}:00`;
}

function sessaoDe(session: Session | null): Sessao | null {
  const email = session?.user?.email;
  if (!email) return null;
  const meta = session.user.user_metadata as
    | { full_name?: string; nome?: string }
    | undefined;
  const nome =
    meta?.full_name ||
    meta?.nome ||
    email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  return { email, nome };
}

function traduzirAuth(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login credentials"))
    return "E-mail ou senha incorretos.";
  if (m.includes("email not confirmed"))
    return "E-mail ainda não confirmado. Verifique sua caixa de entrada.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Este e-mail já está cadastrado. Faça login para entrar.";
  if (m.includes("password should be") || m.includes("password is too short"))
    return "A senha deve ter ao menos 6 caracteres.";
  if (m.includes("invalid email") || m.includes("unable to validate email"))
    return "Informe um e-mail válido.";
  if (m.includes("signup") && m.includes("disabled"))
    return "O cadastro está desabilitado neste projeto Supabase.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Muitas tentativas. Aguarde alguns instantes e tente novamente.";
  return msg || "Não foi possível concluir a operação.";
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hidratado, setHidratado] = useState(false);
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [erroConexao, setErroConexao] = useState<string | null>(null);

  /* ---- Carregamento de dados ---- */
  const carregarDados = useCallback(async () => {
    try {
      const [pac, app, hist] = await Promise.all([
        supabase.from("patients").select("*"),
        supabase.from("appointments").select("*"),
        supabase.from("appointment_history").select("*"),
      ]);
      if (pac.error) throw pac.error;
      if (app.error) throw app.error;
      if (hist.error) throw hist.error;

      const histRows = (hist.data ?? []) as HistoryRow[];
      setPacientes((pac.data ?? []).map((r) => paraPaciente(r as PatientRow)));
      setConsultas(
        (app.data ?? []).map((a) => paraConsulta(a as AppointmentRow, histRows)),
      );
      setErroConexao(null);
    } catch (e) {
      console.error("[MedSchedule] Falha ao carregar dados:", e);
      setErroConexao(
        "Não foi possível carregar os dados. Confirme se o schema do " +
          "Supabase foi criado (supabase/schema.sql).",
      );
    }
  }, []);

  /* ---- Sessão ---- */
  useEffect(() => {
    let ativo = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!ativo) return;
      const s = sessaoDe(data.session);
      setSessao(s);
      if (s) await carregarDados();
      if (ativo) setHidratado(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((evento, session) => {
      if (evento === "SIGNED_OUT") {
        setSessao(null);
        setPacientes([]);
        setConsultas([]);
      } else if (session) {
        setSessao(sessaoDe(session));
      }
    });

    return () => {
      ativo = false;
      sub.subscription.unsubscribe();
    };
  }, [carregarDados]);

  /* ---- Sincronização em segundo plano ---- */
  const persistir = useCallback((fn: () => Promise<void>) => {
    fn().catch((e) => {
      console.error("[MedSchedule] Falha ao sincronizar:", e);
      setErroConexao(
        "Falha ao sincronizar com o Supabase. Verifique a conexão.",
      );
    });
  }, []);

  const registrarHistorico = useCallback(
    async (consultaId: string, acao: string) => {
      const { error } = await supabase
        .from("appointment_history")
        .insert({ appointment_id: consultaId, action: acao });
      if (error) throw error;
    },
    [],
  );

  /* ---- Derivados ---- */
  const consultasDetalhadas = useMemo<ConsultaComPaciente[]>(() => {
    const mapa = new Map(pacientes.map((p) => [p.id, p]));
    return consultas
      .map((c) => {
        const paciente = mapa.get(c.pacienteId);
        if (!paciente) return null;
        const atrasada =
          !ehFinal(c.status) &&
          c.status !== "em_atendimento" &&
          jaPassou(c.data, c.horario);
        return { ...c, paciente, atrasada } satisfies ConsultaComPaciente;
      })
      .filter((c): c is ConsultaComPaciente => c !== null)
      .sort((a, b) =>
        a.data === b.data
          ? a.horario.localeCompare(b.horario)
          : a.data.localeCompare(b.data),
      );
  }, [consultas, pacientes]);

  const getPaciente = useCallback(
    (id: string) => pacientes.find((p) => p.id === id),
    [pacientes],
  );
  const getConsulta = useCallback(
    (id: string) => consultasDetalhadas.find((c) => c.id === id),
    [consultasDetalhadas],
  );
  const consultasDoDia = useCallback(
    (dataISO: string) => consultasDetalhadas.filter((c) => c.data === dataISO),
    [consultasDetalhadas],
  );
  const horariosOcupados = useCallback(
    (dataISO: string, ignorarId?: string) =>
      consultas
        .filter(
          (c) =>
            c.data === dataISO &&
            c.status !== "cancelado" &&
            c.id !== ignorarId,
        )
        .map((c) => c.horario),
    [consultas],
  );

  /* ---- Autenticação ---- */
  const entrar = useCallback(
    async (email: string, senha: string): Promise<Resultado> => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: senha,
      });
      if (error) return { ok: false, erro: traduzirAuth(error.message) };
      setSessao(sessaoDe(data.session));
      await carregarDados();
      return { ok: true };
    },
    [carregarDados],
  );

  const cadastrar = useCallback(
    async (
      nome: string,
      email: string,
      senha: string,
    ): Promise<Resultado & { precisaConfirmar?: boolean }> => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: senha,
        options: { data: { full_name: nome.trim() } },
      });
      if (error) return { ok: false, erro: traduzirAuth(error.message) };
      // Sessão presente = e-mail já confirmado (login imediato).
      if (data.session) {
        setSessao(sessaoDe(data.session));
        await carregarDados();
        return { ok: true };
      }
      // Sem sessão = projeto exige confirmação de e-mail.
      return { ok: true, precisaConfirmar: true };
    },
    [carregarDados],
  );

  const sair = useCallback(() => {
    void supabase.auth.signOut();
    setSessao(null);
    setPacientes([]);
    setConsultas([]);
  }, []);

  const recarregar = useCallback(() => {
    void carregarDados();
  }, [carregarDados]);

  /* ---- Pacientes ---- */
  const criarPaciente = useCallback(
    (dados: NovoPacienteInput) => {
      const novo: Paciente = {
        ...dados,
        id: novoId(),
        criadoEm: agoraDateTime(),
      };
      setPacientes((lista) => [novo, ...lista]);
      persistir(async () => {
        const { error } = await supabase
          .from("patients")
          .insert(paraPatientPayload(novo));
        if (error) throw error;
      });
      return novo;
    },
    [persistir],
  );

  const atualizarPaciente = useCallback(
    (id: string, dados: Partial<NovoPacienteInput>) => {
      setPacientes((lista) =>
        lista.map((p) => (p.id === id ? { ...p, ...dados } : p)),
      );
      persistir(async () => {
        const { error } = await supabase
          .from("patients")
          .update(paraPatientPayload(dados))
          .eq("id", id);
        if (error) throw error;
      });
    },
    [persistir],
  );

  /* ---- Consultas ---- */
  const validarSlot = useCallback(
    (dados: NovaConsultaInput, ignorarId?: string): string | null => {
      if (jaPassou(dados.data, dados.horario))
        return "Não é possível agendar em um horário que já passou.";
      const ocupado = consultas.some(
        (c) =>
          c.data === dados.data &&
          c.horario === dados.horario &&
          c.status !== "cancelado" &&
          c.id !== ignorarId,
      );
      if (ocupado) return "Já existe uma consulta marcada nesse horário.";
      return null;
    },
    [consultas],
  );

  const criarConsulta = useCallback(
    (dados: NovaConsultaInput): Resultado & { consulta?: Consulta } => {
      const erro = validarSlot(dados);
      if (erro) return { ok: false, erro };
      const consulta: Consulta = {
        ...dados,
        id: novoId(),
        status: "agendado",
        anotacaoClinica: "",
        historico: [{ acao: "Consulta agendada", data: agoraDateTime() }],
      };
      setConsultas((lista) => [...lista, consulta]);
      persistir(async () => {
        const { error } = await supabase
          .from("appointments")
          .insert(paraAppointmentPayload(consulta));
        if (error) throw error;
        await registrarHistorico(consulta.id, "Consulta agendada");
      });
      return { ok: true, consulta };
    },
    [validarSlot, persistir, registrarHistorico],
  );

  const atualizarConsulta = useCallback(
    (id: string, dados: NovaConsultaInput): Resultado => {
      const alvo = consultas.find((c) => c.id === id);
      if (!alvo) return { ok: false, erro: "Consulta não encontrada." };
      if (ehFinal(alvo.status))
        return {
          ok: false,
          erro: "Consultas realizadas ou canceladas não podem ser alteradas.",
        };
      const erro = validarSlot(dados, id);
      if (erro) return { ok: false, erro };

      const acao = "Dados da consulta editados";
      setConsultas((lista) =>
        lista.map((c) =>
          c.id === id
            ? {
                ...c,
                ...dados,
                historico: [...c.historico, { acao, data: agoraDateTime() }],
              }
            : c,
        ),
      );
      persistir(async () => {
        const { error } = await supabase
          .from("appointments")
          .update(paraAppointmentPayload(dados))
          .eq("id", id);
        if (error) throw error;
        await registrarHistorico(id, acao);
      });
      return { ok: true };
    },
    [consultas, validarSlot, persistir, registrarHistorico],
  );

  const definirStatus = useCallback(
    (id: string, status: Status) => {
      const acao =
        status === "realizado"
          ? "Marcada como realizada"
          : `Status alterado para ${STATUS_CONFIG[status].label}`;
      setConsultas((lista) =>
        lista.map((c) =>
          c.id === id && !ehFinal(c.status)
            ? {
                ...c,
                status,
                historico: [...c.historico, { acao, data: agoraDateTime() }],
              }
            : c,
        ),
      );
      persistir(async () => {
        const { error } = await supabase
          .from("appointments")
          .update({ status })
          .eq("id", id);
        if (error) throw error;
        await registrarHistorico(id, acao);
      });
    },
    [persistir, registrarHistorico],
  );

  const avancarStatus = useCallback(
    (id: string) => {
      const alvo = consultas.find((c) => c.id === id);
      if (!alvo) return;
      const prox = proximoStatus(alvo.status);
      if (prox) definirStatus(id, prox);
    },
    [consultas, definirStatus],
  );

  const marcarRealizada = useCallback(
    (id: string) => definirStatus(id, "realizado"),
    [definirStatus],
  );

  const cancelarConsulta = useCallback(
    (id: string, motivo: string) => {
      const acao = `Consulta cancelada — ${motivo}`;
      setConsultas((lista) =>
        lista.map((c) =>
          c.id === id && !ehFinal(c.status)
            ? {
                ...c,
                status: "cancelado",
                motivoCancelamento: motivo,
                historico: [...c.historico, { acao, data: agoraDateTime() }],
              }
            : c,
        ),
      );
      persistir(async () => {
        const { error } = await supabase
          .from("appointments")
          .update({ status: "cancelado", cancel_reason: motivo })
          .eq("id", id);
        if (error) throw error;
        await registrarHistorico(id, acao);
      });
    },
    [persistir, registrarHistorico],
  );

  const salvarAnotacao = useCallback(
    (id: string, texto: string, comHistorico = false) => {
      setConsultas((lista) =>
        lista.map((c) =>
          c.id === id
            ? {
                ...c,
                anotacaoClinica: texto,
                historico: comHistorico
                  ? [
                      ...c.historico,
                      {
                        acao: "Anotação clínica atualizada",
                        data: agoraDateTime(),
                      },
                    ]
                  : c.historico,
              }
            : c,
        ),
      );
      persistir(async () => {
        const { error } = await supabase
          .from("appointments")
          .update({ clinical_notes: texto })
          .eq("id", id);
        if (error) throw error;
        if (comHistorico)
          await registrarHistorico(id, "Anotação clínica atualizada");
      });
    },
    [persistir, registrarHistorico],
  );

  const excluirConsulta = useCallback(
    (id: string) => {
      setConsultas((lista) => lista.filter((c) => c.id !== id));
      persistir(async () => {
        const { error } = await supabase
          .from("appointments")
          .delete()
          .eq("id", id);
        if (error) throw error;
      });
    },
    [persistir],
  );

  const valor = useMemo<AppContextValue>(
    () => ({
      hidratado,
      sessao,
      clinica: "Clínica Bela Vida",
      erroConexao,
      pacientes,
      consultas,
      consultasDetalhadas,
      getPaciente,
      getConsulta,
      consultasDoDia,
      horariosOcupados,
      entrar,
      cadastrar,
      sair,
      recarregar,
      criarPaciente,
      atualizarPaciente,
      criarConsulta,
      atualizarConsulta,
      avancarStatus,
      marcarRealizada,
      cancelarConsulta,
      salvarAnotacao,
      excluirConsulta,
    }),
    [
      hidratado,
      sessao,
      erroConexao,
      pacientes,
      consultas,
      consultasDetalhadas,
      getPaciente,
      getConsulta,
      consultasDoDia,
      horariosOcupados,
      entrar,
      cadastrar,
      sair,
      recarregar,
      criarPaciente,
      atualizarPaciente,
      criarConsulta,
      atualizarConsulta,
      avancarStatus,
      marcarRealizada,
      cancelarConsulta,
      salvarAnotacao,
      excluirConsulta,
    ],
  );

  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp deve ser usado dentro de <AppProvider>.");
  return ctx;
}
