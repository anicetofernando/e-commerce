"use client";

import { useT } from "@/components/i18n";
import { useActionState, useState } from "react";
import { Check, X } from "lucide-react";
import type { ThreadFormState } from "@/actions/quote-thread";
import { Textarea, FormAlert } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";

/** Accept / Decline buttons under a pending quotation. */
export function OfferResponse({
  acceptAction,
  declineAction,
}: {
  /** Already bound by the page: binding while rendering loops forever when the form is sent before the page has loaded. */
  acceptAction: (state: ThreadFormState, formData: FormData) => Promise<ThreadFormState>;
  declineAction: (state: ThreadFormState, formData: FormData) => Promise<ThreadFormState>;
}) {
  const tr = useT();
  const [mode, setMode] = useState<"idle" | "accept" | "decline">("idle");
  const [acceptState, accept] = useActionState(acceptAction, undefined);
  const [declineState, decline] = useActionState(declineAction, undefined);
  const error = acceptState?.message ?? declineState?.message;

  if (mode === "idle") {
    return (
      <div className="space-y-2">
        {error && <FormAlert message={error} tone="error" />}
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={() => setMode("accept")}>
            <Check size={16} />
            {tr("Aceitar cotação")}
          </Button>
          <Button type="button" variant="outline" onClick={() => setMode("decline")}>
            <X size={16} />
            {tr("Recusar")}
          </Button>
        </div>
      </div>
    );
  }

  const accepting = mode === "accept";
  return (
    <form action={accepting ? accept : decline} className="space-y-3 rounded-lg border border-ink-200 bg-ink-50/60 p-4">
      <p className="text-sm font-semibold text-ink-900">
        {accepting ? tr("Confirma que aceita esta cotação?") : tr("Quer dizer-nos porque recusa? (opcional)")}
      </p>
      <Textarea
        name="note"
        rows={2}
        placeholder={accepting ? tr("Observações para a entrega ou pagamento (opcional)") : tr("Ex.: preço acima do orçamento, prazo…")}
      />
      <div className="flex flex-wrap gap-2">
        <SubmitButton variant={accepting ? "primary" : "danger"}>{accepting ? tr("Sim, aceito") : tr("Recusar cotação")}</SubmitButton>
        <Button type="button" variant="ghost" onClick={() => setMode("idle")}>
          {tr("Cancelar")}
        </Button>
      </div>
    </form>
  );
}
