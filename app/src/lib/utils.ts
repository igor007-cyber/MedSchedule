// ===================================================================
// MedSchedule — Utilitários: datas, formatação, slots, status
// ===================================================================
import type { Status, TipoConsulta, Convenio } from "./types";

/* ---- Classnames ---- */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/* ---- Regras de funcionamento da clínica ---- */
export const HORA_ABERTURA = 7; // 07:00
export const HORA_FECHAMENTO = 19; // 19:00
export const SLOT_MINUTOS = 30;

/** Todos os horários disponíveis (07:00 → 18:30, slots de 30 min). */
export const SLOTS: string[] = (() => {
  const out: string[] = [];
  for (let h = HORA_ABERTURA; h < HORA_FECHAMENTO; h++) {
    out.push(`${String(h).padStart(2, "0")}:00`);
    out.push(`${String(h).padStart(2, "0")}:30`);
  }
  return out;
})();

export const TIPOS_CONSULTA: TipoConsulta[] = [
  "Primeira Consulta",
  "Retorno",
  "Consulta de Rotina",
  "Exame de Rotina",
  "Procedimento Clínico",
  "Avaliação",
  "Acompanhamento",
];

export const CONVENIOS: Convenio[] = [
  "Particular",
  "Unimed",
  "Bradesco Saúde",
  "SulAmérica",
  "Amil",
];

/* ---- Datas ---- */
const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const MESES_CURTOS = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez",
];
export const DIAS_SEMANA_CURTOS = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];
const DIAS_SEMANA = [
  "Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira",
  "Quinta-feira", "Sexta-feira", "Sábado",
];

/** Data de hoje no formato ISO YYYY-MM-DD (horário local). */
export function todayISO(): string {
  return toISO(new Date());
}

/** Date -> "YYYY-MM-DD" (local, sem deslocamento de fuso). */
export function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/** "YYYY-MM-DD" -> Date à meia-noite local. */
export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, days: number): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

export function addMonths(iso: string, months: number): string {
  const d = fromISO(iso);
  d.setMonth(d.getMonth() + months);
  return toISO(d);
}

/** "8 Mai" */
export function formatCurta(iso: string): string {
  const d = fromISO(iso);
  return `${d.getDate()} ${MESES_CURTOS[d.getMonth()]}`;
}

/** "Quinta, 8 de Maio de 2024" */
export function formatLonga(iso: string): string {
  const d = fromISO(iso);
  return `${DIAS_SEMANA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

/** "Quinta, 8 Mai" */
export function formatMedia(iso: string): string {
  const d = fromISO(iso);
  const dia = DIAS_SEMANA[d.getDay()].replace("-feira", "");
  return `${dia}, ${d.getDate()} ${MESES_CURTOS[d.getMonth()]}`;
}

/** "Maio 2024" */
export function formatMesAno(iso: string): string {
  const d = fromISO(iso);
  return `${MESES[d.getMonth()]} ${d.getFullYear()}`;
}

/** "12/04/1996" — aceita data ISO ou datetime ISO. */
export function formatBR(iso: string): string {
  const d = fromISO(iso.slice(0, 10));
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

/** "14/05/2026 · 09:00" a partir de um datetime ISO. */
export function formatDataHora(iso: string): string {
  const [data, hora = "00:00"] = iso.split("T");
  return `${formatBR(data)} · ${hora.slice(0, 5)}`;
}

/** Grade do mês: 6 semanas x 7 dias (começando no Domingo). */
export function gradeDoMes(refISO: string): { iso: string; doMes: boolean }[][] {
  const ref = fromISO(refISO);
  const ano = ref.getFullYear();
  const mes = ref.getMonth();
  const primeiro = new Date(ano, mes, 1);
  const inicio = new Date(ano, mes, 1 - primeiro.getDay());

  const semanas: { iso: string; doMes: boolean }[][] = [];
  const cursor = new Date(inicio);
  for (let s = 0; s < 6; s++) {
    const semana: { iso: string; doMes: boolean }[] = [];
    for (let d = 0; d < 7; d++) {
      semana.push({ iso: toISO(cursor), doMes: cursor.getMonth() === mes });
      cursor.setDate(cursor.getDate() + 1);
    }
    semanas.push(semana);
  }
  return semanas;
}

/** Idade em anos a partir da data de nascimento. */
export function idade(nascimentoISO: string): number {
  const n = fromISO(nascimentoISO);
  const hoje = new Date();
  let a = hoje.getFullYear() - n.getFullYear();
  const m = hoje.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < n.getDate())) a--;
  return a;
}

/* ---- Horários ---- */
export type Periodo = "manha" | "tarde" | "noite";

export function periodoDe(horario: string): Periodo {
  const h = Number(horario.split(":")[0]);
  if (h < 12) return "manha";
  if (h < 18) return "tarde";
  return "noite";
}

export const PERIODO_LABEL: Record<Periodo, string> = {
  manha: "Manhã",
  tarde: "Tarde",
  noite: "Noite",
};

/** Soma minutos a um horário "HH:mm". */
export function somarMinutos(horario: string, minutos: number): string {
  const [h, m] = horario.split(":").map(Number);
  const total = h * 60 + m + minutos;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** "HH:mm" agora. */
export function agoraHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** A data+horário já passou em relação ao momento atual? */
export function jaPassou(dataISO: string, horario: string): boolean {
  const hoje = todayISO();
  if (dataISO < hoje) return true;
  if (dataISO > hoje) return false;
  return horario < agoraHHMM();
}

/* ---- Formatação ---- */
export function formatBRL(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatCPF(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function formatTelefone(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 10) {
    return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
  }
  return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
}

export function iniciais(nome: string): string {
  const p = nome.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}

/* ---- Status ---- */
export interface StatusInfo {
  label: string;
  /** classes do badge (pílula clara) */
  badge: string;
  /** classe de cor do ponto/indicador */
  dot: string;
  /** ordem no fluxo (-1 = estado final fora do fluxo principal) */
  ordem: number;
}

export const STATUS_CONFIG: Record<Status, StatusInfo> = {
  agendado: {
    label: "Agendado",
    badge: "bg-slate-100 text-slate-600",
    dot: "bg-slate-400",
    ordem: 0,
  },
  confirmado: {
    label: "Confirmado",
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    ordem: 1,
  },
  aguardando: {
    label: "Aguardando",
    badge: "bg-tertiary-50 text-tertiary",
    dot: "bg-tertiary",
    ordem: 2,
  },
  em_atendimento: {
    label: "Em atendimento",
    badge: "bg-primary-50 text-primary-700",
    dot: "bg-primary",
    ordem: 3,
  },
  realizado: {
    label: "Realizado",
    badge: "bg-blue-50 text-blue-700",
    dot: "bg-blue-600",
    ordem: 4,
  },
  cancelado: {
    label: "Cancelado",
    badge: "bg-red-50 text-red-600",
    dot: "bg-red-500",
    ordem: -1,
  },
};

/** Ordem do fluxo principal de status. */
export const FLUXO_STATUS: Status[] = [
  "agendado",
  "confirmado",
  "aguardando",
  "em_atendimento",
  "realizado",
];

/** Próximo status no fluxo, ou null se não houver avanço possível. */
export function proximoStatus(atual: Status): Status | null {
  const i = FLUXO_STATUS.indexOf(atual);
  if (i === -1 || i >= FLUXO_STATUS.length - 1) return null;
  return FLUXO_STATUS[i + 1];
}

/** Estados finais — não podem ser alterados. */
export function ehFinal(status: Status): boolean {
  return status === "realizado" || status === "cancelado";
}
