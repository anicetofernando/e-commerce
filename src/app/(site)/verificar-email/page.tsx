import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MailCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { VerifyCodeForm } from "@/components/auth/verify-code-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Confirmar Email", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function VerifyEmailCodePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  if (user.emailVerified) redirect("/conta");

  return (
    <Container className="py-16">
      <div className="mx-auto flex min-h-[50vh] w-full max-w-sm flex-col items-center justify-center text-center">
      <MailCheck size={48} className="text-brand-600" />
      <h1 className="mt-4 text-2xl font-bold text-ink-900">Confirme o seu email</h1>
      <p className="mt-2 text-sm text-ink-600">
        Enviámos um código de 6 dígitos para <strong className="text-ink-900">{user.email}</strong>. Introduza-o
        abaixo. O código é válido durante 15 minutos.
      </p>
      <VerifyCodeForm />
      </div>
    </Container>
  );
}
