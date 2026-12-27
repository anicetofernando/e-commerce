"use client";

import { useActionState } from "react";
import { subscribeNewsletter } from "@/actions/newsletter";
import { SubmitButton } from "@/components/ui/submit-button";
import { useT } from "@/components/i18n";

export function NewsletterForm({ title, text }: { title: string; text: string }) {
  const tr = useT();
  const [state, formAction] = useActionState(subscribeNewsletter, undefined);

  return (
    <div className="flex flex-col gap-4 border-y border-ink-200 py-6 md:flex-row md:items-center md:justify-between">
      <div>
        <h3 className="text-sm font-bold text-ink-900">{tr(title)}</h3>
        <p className="mt-1 text-sm">{tr(text)}</p>
      </div>
      <div className="w-full md:max-w-md">
      <form action={formAction} className="flex gap-2">
        <input
          type="email"
          name="email"
          required
          placeholder={tr("O seu email")}
          aria-label={tr("O seu email")}
          className="w-full min-w-0 rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 placeholder:text-ink-400 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
        <SubmitButton size="sm" className="h-auto shrink-0 px-4">
          {tr("Subscrever")}
        </SubmitButton>
      </form>
      {state?.message && <p className="mt-2 text-xs text-green-600">{tr(state.message)}</p>}
      {state?.errors?.email && <p className="mt-2 text-xs text-red-600">{tr(state.errors.email[0])}</p>}
      </div>
    </div>
  );
}
