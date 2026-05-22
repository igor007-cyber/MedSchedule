import type { Metadata } from "next";
import { TelaCadastro } from "@/app/src/screens/TelaCadastro/telaCadastro";

export const metadata: Metadata = {
  title: "Criar conta — MedSchedule",
};

export default function CadastroPage() {
  return <TelaCadastro />;
}
