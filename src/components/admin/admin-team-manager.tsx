"use client";

import { useActionState, useState, useTransition } from "react";
import { addAdmin, removeAdmin, resendAdminLink } from "@/actions/admin-team";
import { FieldError, FormAlert, Input, Label } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

type Admin = { id: string; name: string; email: string; hasPassword: boolean };
const BUTTON = "inline-flex h-9 items-center rounded-md border border-ink-200 px-3 text-sm font-medium text-ink-700 hover:border-brand-500 hover:text-brand-600 disabled:opacity-50";

export function AdminTeamManager({ admins, me }: { admins: Admin[]; me: string }) {
  const [state, action] = useActionState(addAdmin, undefined);
  const [notice, setNotice] = useState<{ ok: boolean; message: string }>();
  const [pending, start] = useTransition();

  return (
    <div className="space-y-6">
      <form action={action} className="grid gap-4 rounded-xl border border-ink-100 bg-white p-5 sm:grid-cols-2">
        <h2 className="text-sm font-bold text-ink-900 sm:col-span-2">Novo administrador</h2>
        {state?.message && (
          <div className="sm:col-span-2">
            <FormAlert message={state.message} />
          </div>
        )}
        <div>
          <Label htmlFor="admin-name">Nome</Label>
          <Input id="admin-name" name="name" defaultValue={state?.values?.name} required />
          <FieldError messages={state?.errors?.name} />
        </div>
        <div>
          <Label htmlFor="admin-email">Email</Label>
          <Input id="admin-email" name="email" type="email" defaultValue={state?.values?.email} required />
          <FieldError messages={state?.errors?.email} />
        </div>
        <p className="text-sm text-ink-500 sm:col-span-2">
          A pessoa recebe um email com um link para escolher a palavra-passe. No painel entra sempre com email e palavra-passe, não com o Google.
        </p>
        <div className="sm:col-span-2">
          <SubmitButton>Criar administrador</SubmitButton>
        </div>
      </form>

      {notice && <FormAlert message={notice.message} tone={notice.ok ? "success" : "error"} />}

      <ul className="divide-y divide-ink-100 rounded-xl border border-ink-100 bg-white">
        {admins.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div className="min-w-0">
              <p className="font-semibold text-ink-900">
                {a.name} {a.id === me && <span className="text-xs font-normal text-ink-500">(a sua conta)</span>}
              </p>
              <p className="text-sm break-all text-ink-500">{a.email}</p>
              {!a.hasPassword && <p className="text-xs text-amber-700">Ainda não escolheu a palavra-passe</p>}
            </div>
            {a.id !== me && (
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={pending} className={BUTTON} onClick={() => start(async () => setNotice(await resendAdminLink(a.id)))}>
                  Reenviar link
                </button>
                <button
                  type="button"
                  disabled={pending}
                  className={BUTTON}
                  onClick={() => {
                    if (confirm(`Retirar a ${a.name} o acesso ao painel?`)) start(async () => setNotice(await removeAdmin(a.id)));
                  }}
                >
                  Retirar acesso
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
