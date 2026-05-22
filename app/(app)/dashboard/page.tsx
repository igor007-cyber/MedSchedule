import type { Metadata } from "next";
import { DashboardScreen } from "@/app/src/screens/Deashboard/DashboardScreen";

export const metadata: Metadata = {
  title: "Calendário — MedSchedule",
};

export default function DashboardPage() {
  return <DashboardScreen />;
}
