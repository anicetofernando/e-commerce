"use client";

import { useActionState, useRef, useEffect } from "react";
import { submitContactForm } from "@/actions/contact";
import { Input, Label, Textarea, FieldError, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { useT } from "@/components/i18n";

export function ContactForm() {
  const tr = useT();
  const [state, action] = useActionState(submitContactForm, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.message) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-4">
      {state?.message && <FormAlert message={state.message} tone="success" />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">{tr("Nome")}</Label>
          <Input id="name" name="name" required />
          <FieldError messages={state?.errors?.name} />
        </div>
        <div>
          <Label htmlFor="email">{tr("Email")}</Label>
          <Input id="email" name="email" type="email" required />
          <FieldError messages={state?.errors?.email} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="phone">{tr("Telefone (opcional)")}</Label>
          <Input id="phone" name="phone" />
        </div>
        <div>
          <Label htmlFor="subject">{tr("Assunto")}</Label>
          <Input id="subject" name="subject" placeholder={tr("Ex: Peça para Komatsu PC200-8")} required />
          <FieldError messages={state?.errors?.subject} />
        </div>
      </div>

      <div>
        <Label htmlFor="message">{tr("Mensagem")}</Label>
        <Textarea id="message" name="message" rows={5} placeholder={tr("Descreva a peça ou dúvida, incluindo marca e modelo da máquina, se aplicável.")} required />
        <FieldError messages={state?.errors?.message} />
      </div>

      <SubmitButton size="lg">{tr("Enviar Mensagem")}</SubmitButton>
    </form>
  );
}
