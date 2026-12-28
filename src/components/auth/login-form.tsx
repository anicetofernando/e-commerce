"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login } from "@/actions/auth";
import { Input, Label, FormAlert } from "@/components/ui/field";
import { useT } from "@/components/i18n";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";

export function LoginForm({ next, google }: { next?: string | null; google?: React.ReactNode }) {
  const tr = useT();
  const [state, action] = useActionState(login, undefined);

  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      {state?.message && <FormAlert message={state.message} tone="error" />}

      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder={tr("o.seu@email.com")} required defaultValue={state?.values?.email} />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="password">{tr("Palavra-passe")}</Label>
          <Link href="/recuperar-senha" className="mb-1.5 text-xs font-medium text-brand-600 hover:underline">
            {tr("Esqueceu-se da palavra-passe?")}
          </Link>
        </div>
        <PasswordInput id="password" name="password" autoComplete="current-password" placeholder="••••••••" required />
      </div>

      <SubmitButton className="w-full justify-center" size="lg">
        {tr("Entrar")}
      </SubmitButton>

      {google}

      <p className="text-center text-sm text-ink-500">
        {tr("Ainda não tem conta?")}{" "}
        <Link href="/registar" className="font-semibold text-brand-600 hover:underline">
          {tr("Criar Conta")}
        </Link>
      </p>
    </form>
  );
}
