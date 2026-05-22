import type { Metadata } from "next";
import { HistoricoScreen } from "@/app/src/screens/Historico/HistoricoScreen";

export const metadata: Metadata = {
  title: "Histórico — MedSchedule",
};

export default function HistoricoPage() {
  return <HistoricoScreen />;
}
