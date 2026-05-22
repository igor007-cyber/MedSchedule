import type { Metadata } from "next";
import { ConsultasScreen } from "@/app/src/screens/Consultas/ConsultasScreen";

export const metadata: Metadata = {
  title: "Consultas — MedSchedule",
};

export default function ConsultasPage() {
  return <ConsultasScreen />;
}
