import type { Metadata } from "next";
import { resetPassword } from "@/actions/auth";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Repor Palavra-passe" };

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  // The link works even when this browser is signed in, perhaps to another account.
  const { token } = await params;

  return (
    <AuthShell title="Repor Palavra-passe" subtitle="Escolha uma nova palavra-passe para a sua conta.">
      <ResetPasswordForm reset={resetPassword.bind(null, token)} />
    </AuthShell>
  );
}
