// ===================================================================
// MedSchedule — Conversão entre as linhas do banco (Supabase, em inglês)
// e os modelos usados no app (em português).
// ===================================================================
import type {
  Consulta,
  Convenio,
  Paciente,
  Status,
  TipoConsulta,
} from "./types";

/* ---- Linhas do banco ---- */
export interface PatientRow {
  id: string;
  full_name: string;
  cpf: string | null;
  phone: string | null;
  birth_date: string | null;
  email: string | null;
  notes: string | null;
  created_at: string;
}

export interface AppointmentRow {
  id: string;
  patient_id: string;
  date: string;
  time: string;
  duration_min: number;
  type: string;
  insurance: string;
  price: number | string;
  status: Status;
  notes: string | null;
  clinical_notes: string | null;
  cancel_reason: string | null;
  created_at: string;
}

export interface HistoryRow {
  id: string;
  appointment_id: string;
  action: string;
  created_at: string;
}

/* ---- Banco → App ---- */
export function paraPaciente(r: PatientRow): Paciente {
  return {
    id: r.id,
    nome: r.full_name,
    cpf: r.cpf ?? "",
    telefone: r.phone ?? "",
    nascimento: r.birth_date ?? "",
    email: r.email ?? "",
    observacoes: r.notes ?? "",
    criadoEm: r.created_at,
  };
}

export function paraConsulta(a: AppointmentRow, historico: HistoryRow[]): Consulta {
  return {
    id: a.id,
    pacienteId: a.patient_id,
    data: a.date,
    horario: a.time.slice(0, 5),
    duracao: a.duration_min,
    tipo: a.type as TipoConsulta,
    convenio: a.insurance as Convenio,
    valor: Number(a.price) || 0,
    observacoes: a.notes ?? "",
    status: a.status,
    anotacaoClinica: a.clinical_notes ?? "",
    motivoCancelamento: a.cancel_reason ?? undefined,
    historico: historico
      .filter((h) => h.appointment_id === a.id)
      .sort((x, y) => x.created_at.localeCompare(y.created_at))
      .map((h) => ({ acao: h.action, data: h.created_at })),
  };
}

/* ---- App → Banco (payloads de escrita) ---- */
export function paraPatientPayload(p: Partial<Paciente>) {
  const out: Record<string, unknown> = {};
  if (p.id !== undefined) out.id = p.id;
  if (p.nome !== undefined) out.full_name = p.nome;
  if (p.cpf !== undefined) out.cpf = p.cpf || null;
  if (p.telefone !== undefined) out.phone = p.telefone || null;
  if (p.nascimento !== undefined) out.birth_date = p.nascimento || null;
  if (p.email !== undefined) out.email = p.email || null;
  if (p.observacoes !== undefined) out.notes = p.observacoes || null;
  return out;
}

export function paraAppointmentPayload(c: Partial<Consulta>) {
  const out: Record<string, unknown> = {};
  if (c.id !== undefined) out.id = c.id;
  if (c.pacienteId !== undefined) out.patient_id = c.pacienteId;
  if (c.data !== undefined) out.date = c.data;
  if (c.horario !== undefined) out.time = c.horario;
  if (c.duracao !== undefined) out.duration_min = c.duracao;
  if (c.tipo !== undefined) out.type = c.tipo;
  if (c.convenio !== undefined) out.insurance = c.convenio;
  if (c.valor !== undefined) out.price = c.valor;
  if (c.status !== undefined) out.status = c.status;
  if (c.observacoes !== undefined) out.notes = c.observacoes || null;
  if (c.anotacaoClinica !== undefined)
    out.clinical_notes = c.anotacaoClinica || null;
  if (c.motivoCancelamento !== undefined)
    out.cancel_reason = c.motivoCancelamento || null;
  return out;
}
