import type { Metadata } from "next";
import { LoginScreen } from "@/app/src/screens/Login/LoginScreen";

export const metadata: Metadata = {
  title: "Entrar — MedSchedule",
};

export default function LoginPage() {
  return <LoginScreen />;
}
