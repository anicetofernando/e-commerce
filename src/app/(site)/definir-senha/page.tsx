import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { KeyRound } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SetPasswordForm } from "@/components/auth/set-password-form";
import { requireUser } from "@/lib/auth";
import { needsPassword } from "@/lib/google-account";

export const metadata: Metadata = { title: "Definir Palavra-passe", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function SetPasswordPage() {
  const user = await requireUser();
  if (!needsPassword(user)) redirect("/conta");

  return (
    <Container className="py-16">
      <div className="mx-auto flex w-full max-w-sm flex-col items-center text-center">
        <KeyRound size={44} className="text-brand-600" />
        <h1 className="mt-4 text-2xl font-bold text-ink-900">Email confirmado!</h1>
        <p className="mt-2 text-sm text-ink-600">
          A sua conta na Albimaq está criada. Escolha uma palavra-passe para voltar a entrar quando quiser e acompanhar os
          seus pedidos.
        </p>
        <SetPasswordForm />
      </div>
    </Container>
  );
}
