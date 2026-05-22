import { redirect } from "next/navigation";

/** Raiz — encaminha para o login (que redireciona ao sistema se já autenticado). */
export default function Home() {
  redirect("/login");
}
