// ===================================================================
// MedSchedule — Modelo de dados
// ===================================================================

/** Fluxo de status: agendado -> confirmado -> aguardando -> em_atendimento -> realizado
 *  Fluxo alternativo: agendado/confirmado -> cancelado */
export type Status =
  | "agendado"
  | "confirmado"
  | "aguardando"
  | "em_atendimento"
  | "realizado"
  | "cancelado";

export type TipoConsulta =
  | "Primeira Consulta"
  | "Retorno"
  | "Consulta de Rotina"
  | "Exame de Rotina"
  | "Procedimento Clínico"
  | "Avaliação"
  | "Acompanhamento";

export type Convenio =
  | "Particular"
  | "Unimed"
  | "Bradesco Saúde"
  | "SulAmérica"
  | "Amil";

export interface Paciente {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  nascimento: string; // ISO YYYY-MM-DD
  email: string;
  observacoes: string;
  criadoEm: string; // ISO datetime
}

export interface HistoricoEntrada {
  acao: string;
  data: string; // ISO datetime
}

export interface Consulta {
  id: string;
  pacienteId: string;
  data: string; // ISO YYYY-MM-DD
  horario: string; // HH:mm — slots de 30 min
  duracao: number; // minutos
  tipo: TipoConsulta;
  convenio: Convenio;
  valor: number;
  observacoes: string;
  status: Status;
  anotacaoClinica: string;
  motivoCancelamento?: string;
  historico: HistoricoEntrada[];
}

/** Consulta + dados do paciente resolvidos — usado nas telas. */
export interface ConsultaComPaciente extends Consulta {
  paciente: Paciente;
  /** true quando o horário já passou e a consulta não foi finalizada/cancelada. */
  atrasada: boolean;
}
