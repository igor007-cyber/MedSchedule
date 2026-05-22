import type { Metadata } from "next";
import { AgendaScreen } from "@/app/src/screens/Agenda/AgendaScreen";

export const metadata: Metadata = {
  title: "Agenda do dia — MedSchedule",
};

export default function AgendaPage() {
  return <AgendaScreen />;
}
