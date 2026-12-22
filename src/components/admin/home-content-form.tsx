"use client";

import { useActionState, type ReactNode } from "react";
import Image from "next/image";
import { Input, Textarea, Label, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveHomeContent } from "@/actions/admin-home";
import { ACTIVITY_KEYS, DEFAULT_HOME_CONTENT, LIMITS, type HomeContent } from "@/lib/home-content";

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-ink-100 bg-white p-6">
      <h2 className="text-base font-bold text-ink-900">{title}</h2>
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  name,
  value,
  placeholder,
  max,
  long,
}: {
  label: string;
  name: string;
  value: string;
  placeholder: string;
  max: number;
  long?: boolean;
}) {
  return (
    <div>
      <Label>{label}</Label>
      {long ? (
        <Textarea name={name} defaultValue={value} placeholder={placeholder} maxLength={max} className="min-h-20" />
      ) : (
        <Input name={name} defaultValue={value} placeholder={placeholder} maxLength={max} />
      )}
    </div>
  );
}

/** Admin form for every text of the home page blocks. Empty fields go back to the original text. */
export function HomeContentForm({ content }: { content: HomeContent }) {
  const [state, formAction] = useActionState(saveHomeContent, undefined);
  const D = DEFAULT_HOME_CONTENT;

  return (
    <form action={formAction} className="max-w-4xl space-y-6">
      <FormAlert message={state?.message} tone={state?.ok ? "success" : "error"} />

      <Section title="Topo da página (hero)" hint="Os slides do hero editam-se em Hero (Início). Aqui ficam as 3 garantias por baixo dos botões.">
        <div className="grid gap-4 sm:grid-cols-3">
          {D.heroBadges.map((d, i) => (
            <Field key={i} label={`Garantia ${i + 1}`} name={`heroBadge_${i}`} value={content.heroBadges[i]} placeholder={d} max={LIMITS.short} />
          ))}
        </div>
      </Section>

      <Section title="O que fazemos" hint="Bloco das 4 atividades. Os cartões também aparecem no menu Serviços.">
        <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
          <Field label="Etiqueta" name="activitiesEyebrow" value={content.activitiesEyebrow} placeholder={D.activitiesEyebrow} max={LIMITS.short} />
          <Field label="Título" name="activitiesTitle" value={content.activitiesTitle} placeholder={D.activitiesTitle} max={LIMITS.title} />
        </div>
        <Field label="Texto" name="activitiesIntro" value={content.activitiesIntro} placeholder={D.activitiesIntro} max={LIMITS.text} long />

        <div className="grid gap-4 lg:grid-cols-2">
          {ACTIVITY_KEYS.map((key) => {
            const a = content.activities[key];
            const d = D.activities[key];
            return (
              <fieldset key={key} className="space-y-3 rounded-lg border border-ink-100 bg-ink-50/50 p-4">
                <legend className="px-1 text-sm font-bold text-brand-700">{d.title}</legend>
                <div className="flex items-center gap-3">
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-ink-900">
                    <Image src={a.image} alt="" fill sizes="96px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 text-xs">
                    <input type="hidden" name={`act_${key}_imageCurrent`} value={a.image} />
                    <Label>Trocar imagem (JPG, PNG ou WebP, até 3 MB)</Label>
                    <input name={`act_${key}_image`} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-xs" />
                    {a.image !== d.image && (
                      <label className="mt-1 flex items-center gap-1.5 text-ink-500">
                        <input type="checkbox" name={`act_${key}_imageDefault`} /> Repor a imagem original
                      </label>
                    )}
                  </div>
                </div>
                <Field label="Título" name={`act_${key}_title`} value={a.title} placeholder={d.title} max={LIMITS.title} />
                <Field label="Descrição" name={`act_${key}_description`} value={a.description} placeholder={d.description} max={LIMITS.text} long />
                <div>
                  <Label>Pontos (um por linha, até 5)</Label>
                  <Textarea name={`act_${key}_points`} defaultValue={a.points.join("\n")} placeholder={d.points.join("\n")} className="min-h-20" />
                </div>
                <Field label="Texto do botão" name={`act_${key}_cta`} value={a.cta} placeholder={d.cta} max={LIMITS.short} />
              </fieldset>
            );
          })}
        </div>
      </Section>

      <Section title="Faixa “Não encontrou a peça?”">
        <Field label="Título" name="ctaBandTitle" value={content.ctaBandTitle} placeholder={D.ctaBandTitle} max={LIMITS.title} />
        <Field label="Texto" name="ctaBandText" value={content.ctaBandText} placeholder={D.ctaBandText} max={LIMITS.text} long />
      </Section>

      <Section title="Porquê a Albimaq" hint="Os números deste bloco editam-se em Definições → Números da empresa.">
        <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
          <Field label="Etiqueta" name="whyEyebrow" value={content.whyEyebrow} placeholder={D.whyEyebrow} max={LIMITS.short} />
          <Field label="Título" name="whyTitle" value={content.whyTitle} placeholder={D.whyTitle} max={LIMITS.title} />
        </div>
        <Field label="Texto" name="whyText" value={content.whyText} placeholder={D.whyText} max={LIMITS.text} long />
        <div className="grid gap-4 sm:grid-cols-2">
          {D.values.map((d, i) => (
            <fieldset key={i} className="space-y-2 rounded-lg border border-ink-100 bg-ink-50/50 p-4">
              <legend className="px-1 text-sm font-bold text-ink-700">Valor {i + 1}</legend>
              <Field label="Título" name={`value_${i}_title`} value={content.values[i].title} placeholder={d.title} max={LIMITS.title} />
              <Field label="Texto" name={`value_${i}_text`} value={content.values[i].text} placeholder={d.text} max={LIMITS.text} long />
            </fieldset>
          ))}
        </div>
      </Section>

      <Section title="Como funciona">
        <div className="grid gap-4 sm:grid-cols-[200px_1fr_220px]">
          <Field label="Etiqueta" name="stepsEyebrow" value={content.stepsEyebrow} placeholder={D.stepsEyebrow} max={LIMITS.short} />
          <Field label="Título" name="stepsTitle" value={content.stepsTitle} placeholder={D.stepsTitle} max={LIMITS.title} />
          <Field label="Texto do botão" name="stepsCta" value={content.stepsCta} placeholder={D.stepsCta} max={LIMITS.short} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {D.steps.map((d, i) => (
            <fieldset key={i} className="space-y-2 rounded-lg border border-ink-100 bg-ink-50/50 p-4">
              <legend className="px-1 text-sm font-bold text-ink-700">Passo {i + 1}</legend>
              <Field label="Título" name={`step_${i}_title`} value={content.steps[i].title} placeholder={d.title} max={LIMITS.title} />
              <Field label="Texto" name={`step_${i}_text`} value={content.steps[i].text} placeholder={d.text} max={LIMITS.text} long />
            </fieldset>
          ))}
        </div>
      </Section>

      <Section title="Blog" hint="Os artigos editam-se em Blog. Aqui fica o título do bloco.">
        <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
          <Field label="Etiqueta" name="newsEyebrow" value={content.newsEyebrow} placeholder={D.newsEyebrow} max={LIMITS.short} />
          <Field label="Título" name="newsTitle" value={content.newsTitle} placeholder={D.newsTitle} max={LIMITS.title} />
        </div>
      </Section>

      <Section title="Fale connosco" hint="Telefones, morada e horário vêm de Definições.">
        <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
          <Field label="Etiqueta" name="contactEyebrow" value={content.contactEyebrow} placeholder={D.contactEyebrow} max={LIMITS.short} />
          <Field label="Título" name="contactTitle" value={content.contactTitle} placeholder={D.contactTitle} max={LIMITS.title} />
        </div>
        <Field label="Texto" name="contactText" value={content.contactText} placeholder={D.contactText} max={LIMITS.text} long />
      </Section>

      <div className="sticky bottom-0 -mx-1 flex items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white/95 p-4 shadow-lg backdrop-blur">
        <p className="text-xs text-ink-500">Um campo deixado vazio volta ao texto original.</p>
        <SubmitButton>Guardar textos</SubmitButton>
      </div>
    </form>
  );
}
