import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MailCheck } from "lucide-react";
import { Container } from "@/components/ui/container";
import { VerifyCodeForm } from "@/components/auth/verify-code-form";
import { logout } from "@/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Confirmar Email", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function VerifyEmailCodePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  if (user.emailVerified) redirect("/conta");
  const active = await prisma.user.count({
    where: { id: user.id, emailVerificationCodeHash: { not: null }, emailVerificationCodeExpiresAt: { gt: new Date() } },
  });

  return (
    <Container className="py-16">
      <div className="mx-auto flex min-h-[50vh] w-full max-w-sm flex-col items-center justify-center text-center">
      <MailCheck size={48} className="text-brand-600" />
      <h1 className="mt-4 text-2xl font-bold text-ink-900">Confirme o seu email</h1>
      <p className="mt-2 text-sm text-ink-600">
        {active ? (
          <>
            Enviámos um código de 6 dígitos para <strong className="text-ink-900">{user.email}</strong>. Introduza-o
            abaixo para abrir a sua conta. O código é válido durante 15 minutos.
          </>
        ) : (
          <>
            Falta confirmar <strong className="text-ink-900">{user.email}</strong> para abrir a sua conta. Peça um novo
            código abaixo.
          </>
        )}
      </p>
      <VerifyCodeForm />
      <form action={logout} className="mt-3 text-sm text-ink-500">
        O email está errado?{" "}
        <button type="submit" className="font-semibold text-brand-600 hover:underline">
          Sair e usar outro
        </button>
      </form>
      </div>
    </Container>
  );
}
