import type { Metadata } from "next";
import { NotFoundScreen } from "@/app/src/screens/404/NotFoundScreen";

export const metadata: Metadata = {
  title: "Página não encontrada — MedSchedule",
};

export default function NotFound() {
  return <NotFoundScreen />;
}
