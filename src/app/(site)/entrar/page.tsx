import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const next = safeNextPath((await searchParams).redirect);
  const user = await getCurrentUser();
  if (user) redirect(next ?? (user.role === "ADMIN" ? "/admin" : "/conta"));

  return (
    <AuthShell title="Aceder à Conta" subtitle="Entre para consultar as suas encomendas e endereços.">
      <LoginForm next={next} />
    </AuthShell>
  );
}
