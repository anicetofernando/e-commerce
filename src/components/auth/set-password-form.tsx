"use client";

import { useActionState } from "react";
import Link from "next/link";
import { setInitialPassword } from "@/actions/quotes";
import { Input, Label, FieldError } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export function SetPasswordForm() {
  const [state, action] = useActionState(setInitialPassword, undefined);
  return (
    <form action={action} className="mt-8 w-full space-y-4 text-left">
      <div>
        <Label htmlFor="password">Palavra-passe</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres, com letras e números"
          required
          autoFocus
        />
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
