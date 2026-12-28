"use client";

import { useT } from "@/components/i18n";
import { useActionState } from "react";
import { updateProfile } from "@/actions/account";
import { Input, Label, FieldError, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";

export function ProfileForm({
  name,
  email,
  phone,
  company,
  taxId,
  customer = true,
}: {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  taxId?: string | null;
  /** Off for the company's own staff, who have no company or NUIT to fill in. */
  customer?: boolean;
}) {
  const tr = useT();
  const [state, action] = useActionState(updateProfile, undefined);

  return (
    <form action={action} className="grid gap-4 rounded-lg border border-ink-100 bg-white p-5 sm:grid-cols-2">
      {state?.message && (
        <div className="sm:col-span-2">
          <FormAlert message={state.message} tone="success" />
        </div>
      )}

      <div>
        <Label htmlFor="name">{tr("Nome Completo")}</Label>
        <Input id="name" name="name" defaultValue={name} required />
        <FieldError messages={state?.errors?.name} />
      </div>
      <div>
        <Label htmlFor="email">{tr("Email")}</Label>
        <Input id="email" defaultValue={email} disabled />
      </div>
      <div>
        <Label htmlFor="phone">{tr("Telefone")}</Label>
        <Input id="phone" name="phone" defaultValue={phone ?? ""} />
      </div>
      {customer && (
        <>
      <div>
        <Label htmlFor="company">{tr("Empresa")}</Label>
        <Input id="company" name="company" defaultValue={company ?? ""} />
      </div>
      <div>
        <Label htmlFor="taxId">{tr("NUIT")}</Label>
        <Input id="taxId" name="taxId" defaultValue={taxId ?? ""} />
      </div>
        </>
      )}

      <div className="sm:col-span-2">
        <SubmitButton>{tr("Guardar Alterações")}</SubmitButton>
      </div>
    </form>
  );
}
