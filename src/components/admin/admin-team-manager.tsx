"use client";

import { useActionState, useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { addAdmin, removeAdmin, resendAdminLink } from "@/actions/admin-team";
import { DataTable, StatusPill } from "@/components/admin/data-table";
import { FieldError, FormAlert, Input, Label } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

type Admin = { id: string; name: string; email: string; hasPassword: boolean };
const BUTTON = "inline-flex h-8 items-center rounded-md border border-ink-200 px-3 text-sm font-medium text-ink-700 hover:border-brand-500 hover:text-brand-600 whitespace-nowrap disabled:opacity-50";

export function AdminTeamManager({ admins, me }: { admins: Admin[]; me: string }) {
  const [state, action] = useActionState(addAdmin, undefined);
  const [notice, setNotice] = useState<{ ok: boolean; message: string }>();
  const [creating, setCreating] = useState(false);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-5">
      {!creating ? (
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-ink-300 py-4 text-sm font-semibold text-ink-600 hover:border-brand-500 hover:text-brand-600"
        >
          <Plus size={16} /> Novo administrador
        </button>
      ) : (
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
        <div className="flex gap-2 sm:col-span-2">
          <SubmitButton>Criar administrador</SubmitButton>
          <button type="button" onClick={() => setCreating(false)} className="rounded-md px-3 py-2 text-sm font-medium text-ink-500 hover:text-ink-800">
            Fechar
          </button>
        </div>
      </form>
      )}

      {notice && <FormAlert message={notice.message} tone={notice.ok ? "success" : "error"} />}

      <DataTable
        columns={[{ label: "Nome" }, { label: "Email" }, { label: "Estado" }, { label: "Ações", align: "right", pinned: "sm" }]}
        rows={admins.map((a) => ({
          id: a.id,
          sort: [a.name, a.email, a.hasPassword ? "Ativo" : "Falta"],
          cells: [
            <span key="n" className="font-medium whitespace-nowrap text-ink-900">
              {a.name}
              {a.id === me && <span className="rounded-full max-sm:mt-1 max-sm:block max-sm:w-fit sm:ml-2 bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">A sua conta</span>}
            </span>,
            <span key="e" className="whitespace-nowrap">{a.email}</span>,
            <StatusPill key="s" on={a.hasPassword} yes="Ativo" no="Falta escolher a palavra-passe" />,
            a.id === me ? (
              "—"
            ) : (
              <div key="a" className="flex justify-end gap-2">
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
            ),
          ],
        }))}
      />
    </div>
  );
}
