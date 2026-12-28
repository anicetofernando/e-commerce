"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signup } from "@/actions/auth";
import { Input, Label, FieldError, FormAlert } from "@/components/ui/field";
import { useT } from "@/components/i18n";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";

export function SignupForm({ google }: { google?: React.ReactNode }) {
  const tr = useT();
  const [state, action] = useActionState(signup, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.message && <FormAlert message={state.message} tone="error" />}

      <div>
        <Label htmlFor="name">{tr("Nome Completo")}</Label>
        <Input id="name" name="name" defaultValue={state?.values?.name} placeholder={tr("O seu nome")} required />
        <FieldError messages={state?.errors?.name} />
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" defaultValue={state?.values?.email} type="email" placeholder={tr("o.seu@email.com")} required />
        <FieldError messages={state?.errors?.email} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="phone">{tr("Telefone")}</Label>
          <Input id="phone" name="phone" defaultValue={state?.values?.phone} placeholder="+258 8..." />
          <FieldError messages={state?.errors?.phone} />
        </div>
        <div>
          <Label htmlFor="company">{tr("Empresa (opcional)")}</Label>
          <Input id="company" name="company" defaultValue={state?.values?.company} placeholder={tr("Nome da empresa")} />
        </div>
      </div>

      <div>
        <Label htmlFor="password">{tr("Palavra-passe")}</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" placeholder="••••••••" required />
        <p className="mt-1.5 text-xs text-ink-500">{tr("Mínimo 8 caracteres, com letras e números")}</p>
        <FieldError messages={state?.errors?.password} />
      </div>

      <SubmitButton className="w-full justify-center" size="lg">
        {tr("Criar Conta")}
      </SubmitButton>

      {google}

      <p className="text-center text-sm text-ink-500">
        {tr("Já tem conta?")}{" "}
        <Link href="/entrar" className="font-semibold text-brand-600 hover:underline">
          {tr("Entrar")}
        </Link>
      </p>
    </form>
  );
}
