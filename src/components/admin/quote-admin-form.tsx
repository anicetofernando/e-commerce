"use client";

import { useActionState } from "react";
import type { AuthFormState } from "@/actions/auth";
import { Label, Select, Textarea, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { QUOTE_STATUS_LABELS } from "@/lib/quote";

export function QuoteAdminForm({
  save,
  status,
  adminNotes,
}: {
  /** Already bound by the page: binding while rendering loops forever when the form is sent before the page has loaded. */
  save: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  status: string;
  adminNotes: string;
}) {
  const [state, action] = useActionState(save, undefined);
  return (
    <form key={JSON.stringify([status, adminNotes])} action={action} className="space-y-4">
      <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />
      <div>
        <Label htmlFor="status">Estado</Label>
        <Select id="status" name="status" defaultValue={status}>
          {Object.entries(QUOTE_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor="adminNotes">Notas internas</Label>
        <Textarea
          id="adminNotes"
          name="adminNotes"
          rows={6}
          defaultValue={adminNotes}
          placeholder="Preço proposto, contactos feitos… (o cliente não vê)"
        />
      </div>
      <SubmitButton className="w-full">Guardar</SubmitButton>
    </form>
  );
}
