import type { Metadata } from "next";
import { ConfiguracoesScreen } from "@/app/src/screens/Configuracoes/ConfiguracoesScreen";

export const metadata: Metadata = {
  title: "Configurações — MedSchedule",
};

export default function ConfiguracoesPage() {
  return <ConfiguracoesScreen />;
}
