"use client";

import { useActionState } from "react";
import Link from "next/link";
import { setInitialPassword } from "@/actions/quotes";
import { Label, FieldError } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";

export function SetPasswordForm() {
  const [state, action] = useActionState(setInitialPassword, undefined);
  return (
    <form action={action} className="mt-8 w-full space-y-4 text-left">
      <div>
        <Label htmlFor="password">Palavra-passe</Label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          placeholder="••••••••"
          required
          autoFocus
        />
        <p className="mt-1.5 text-xs text-ink-500">Mínimo 8 caracteres, com letras e números</p>
        <FieldError messages={state?.errors?.password} />
      </div>
      <SubmitButton className="w-full justify-center" size="lg">
        Guardar e continuar
      </SubmitButton>
      <p className="text-center text-sm">
        <Link href="/conta/cotacoes" className="text-ink-500 hover:text-brand-600">
          Fazer isto mais tarde
        </Link>
      </p>
    </form>
  );
}
