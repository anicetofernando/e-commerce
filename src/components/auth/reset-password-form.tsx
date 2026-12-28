"use client";

import { useActionState } from "react";
import type { AuthFormState } from "@/actions/auth";
import { Label, FormAlert } from "@/components/ui/field";
import { useT } from "@/components/i18n";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";

export function ResetPasswordForm({
  reset,
}: {
  /** Already bound by the page: binding while rendering loops forever when the form is sent before the page has loaded. */
  reset: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
}) {
  const tr = useT();
  const [state, action] = useActionState(reset, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.message && <FormAlert message={state.message} tone="error" />}

      <div>
        <Label htmlFor="password">{tr("Nova Palavra-passe")}</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" placeholder="••••••••" required autoFocus />
        <p className="mt-1.5 text-xs text-ink-500">{tr("Mínimo 8 caracteres, com letras e números")}</p>
        {state?.errors?.password && <p className="mt-1.5 text-sm text-red-600">{tr(state.errors.password[0])}</p>}
      </div>

      <SubmitButton className="w-full justify-center" size="lg">
        {tr("Repor Palavra-passe")}
      </SubmitButton>
    </form>
  );
}
