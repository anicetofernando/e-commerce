import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";
import { googleErrorMessage } from "@/lib/google-account";
import { googleConfig } from "@/lib/google-oauth";
import { safeNextPath } from "@/lib/utils";
import { FormAlert } from "@/components/ui/field";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string; google?: string }> }) {
  const params = await searchParams;
  const next = safeNextPath(params.redirect);
  const googleError = googleErrorMessage(params.google);
  const user = await getCurrentUser();
  if (user) redirect(next ?? (user.role === "ADMIN" ? "/admin" : "/conta"));

  return (
    <AuthShell title="Aceder à Conta" subtitle="Entre para ver as suas cotações, mensagens e encomendas.">
      {googleError && (
        <div className="mb-4">
          <FormAlert message={googleError} tone="error" />
        </div>
      )}
      <LoginForm next={next} google={googleConfig() && <GoogleButton next={next} />} />
    </AuthShell>
  );
}
