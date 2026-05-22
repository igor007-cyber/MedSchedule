import type { Metadata } from "next";
import { PatientsScreen } from "@/app/src/screens/Cadastro/PatientsScreen";

export const metadata: Metadata = {
  title: "Pacientes — MedSchedule",
};

export default function PacientesPage() {
  return <PatientsScreen />;
}
