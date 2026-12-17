"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { verifyEmailCode, resendVerificationCode, type AuthFormState } from "@/actions/auth";
import { Input, FieldError, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export function VerifyCodeForm({
  verifyAction = verifyEmailCode,
  resendAction = resendVerificationCode,
  laterHref = "/conta",
  laterLabel = "Confirmar mais tarde",
}: {
  verifyAction?: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  resendAction?: () => Promise<{ ok: boolean; message: string }>;
  laterHref?: string;
  laterLabel?: string;
}) {
  const [state, action] = useActionState(verifyAction, undefined);
  const [isResending, startResend] = useTransition();
  const [resend, setResend] = useState<{ message: string; ok: boolean } | undefined>();

  return (
    <div className="mt-8 w-full space-y-4">
      <form action={action} className="space-y-4">
        <Input
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          placeholder="000000"
          aria-label="Código de confirmação"
          required
          autoFocus
          className="text-center font-mono text-2xl tracking-[0.5em]"
        />
        <FieldError messages={state?.errors?.code} />
        {state?.message && <FormAlert message={state.message} tone="error" />}
        <SubmitButton className="w-full justify-center" size="lg">
          Confirmar Email
        </SubmitButton>
      </form>

      {resend && <FormAlert message={resend.message} tone={resend.ok ? "success" : "error"} />}

      <p className="text-sm text-ink-500">
        Não recebeu o código? Verifique a pasta de spam ou{" "}
        <button
          type="button"
          disabled={isResending}
          onClick={() =>
            startResend(async () => {
              setResend(await resendAction());
            })
          }
          className="font-semibold text-brand-600 hover:underline disabled:opacity-50"
        >
          {isResending ? "a enviar..." : "envie um novo código"}
        </button>
        .
      </p>
      <p className="text-sm">
        <Link href={laterHref} className="text-ink-500 hover:text-brand-600">
          {laterLabel}
        </Link>
      </p>
    </div>
  );
}
