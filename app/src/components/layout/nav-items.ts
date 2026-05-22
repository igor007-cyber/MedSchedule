import {
  CalendarDays,
  ClipboardList,
  History,
  Settings,
  Sun,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

/** Itens de navegação — compartilhados entre a sidebar e o menu mobile. */
export const NAV: NavItem[] = [
  { href: "/dashboard", label: "Calendário", icon: CalendarDays },
  { href: "/agenda", label: "Agenda do dia", icon: Sun },
  { href: "/pacientes", label: "Pacientes", icon: Users },
  { href: "/consultas", label: "Consultas", icon: ClipboardList },
  { href: "/historico", label: "Histórico", icon: History },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];
