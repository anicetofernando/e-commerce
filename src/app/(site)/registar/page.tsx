import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { SignupForm } from "@/components/auth/signup-form";
import { getCurrentUser } from "@/lib/auth";
import { googleConfig } from "@/lib/google-oauth";

export const metadata: Metadata = { title: "Criar Conta" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/conta");

  return (
    <AuthShell title="Criar Conta" subtitle="Registe-se para acompanhar as suas encomendas e favoritos.">
      {googleConfig() && <GoogleButton />}
      <SignupForm />
    </AuthShell>
  );
}
