"use client";

import { useActionState } from "react";
import { updateQuote } from "@/actions/quotes";
import { Label, Select, Textarea, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { QUOTE_STATUS_LABELS } from "@/lib/quote";

export function QuoteAdminForm({ id, status, adminNotes }: { id: string; status: string; adminNotes: string }) {
  const [state, action] = useActionState(updateQuote.bind(null, id), undefined);
  const saved = state?.values;
  return (
    <form key={JSON.stringify(saved ?? null)} action={action} className="space-y-4">
      <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />
      <div>
        <Label htmlFor="status">Estado</Label>
        <Select id="status" name="status" defaultValue={saved?.status ?? status}>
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
          defaultValue={saved?.adminNotes ?? adminNotes}
          placeholder="Preço proposto, contactos feitos… (o cliente não vê)"
        />
      </div>
      <SubmitButton className="w-full">Guardar</SubmitButton>
    </form>
  );
}
