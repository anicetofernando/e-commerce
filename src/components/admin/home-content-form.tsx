"use client";

import { useActionState } from "react";
import Image from "next/image";
import { Label, FormAlert } from "@/components/ui/field";
import { ContentField as Field, ContentSection as Section } from "@/components/admin/content-fields";
import { RepeatableList } from "@/components/admin/repeatable-list";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveHomeContent } from "@/actions/admin-home";
import { ACTIVITY_KEYS, DEFAULT_HOME_CONTENT, LIMITS, MAX_TESTIMONIALS, type HomeContent } from "@/lib/home-content";

/** Current picture, a file field to replace it and, once changed, a box to go back to the original. */
function ImagePicker({ name, current, original }: { name: string; current: string; original: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-ink-900">
        <Image src={current} alt="" fill sizes="96px" className="object-cover" />
      </div>
      <div className="min-w-0 flex-1 text-xs">
        <input type="hidden" name={`${name}Current`} value={current} />
        <Label>Trocar imagem (JPG, PNG ou WebP, até 3 MB)</Label>
        <input name={name} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-xs" />
        {current !== original && (
          <label className="mt-1 flex items-center gap-1.5 text-ink-500">
            <input type="checkbox" name={`${name}Default`} /> Repor a imagem original
          </label>
        )}
      </div>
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

      <Section title="O que fazemos" hint="Os 4 blocos com foto. Também aparecem no menu Serviços.">
        <Field label="Título" name="activitiesTitle" value={content.activitiesTitle} placeholder={D.activitiesTitle} max={LIMITS.title} />

        <div className="grid gap-4 lg:grid-cols-2">
          {ACTIVITY_KEYS.map((key) => {
            const a = content.activities[key];
            const d = D.activities[key];
            return (
              <fieldset key={key} className="space-y-3 rounded-lg border border-ink-100 bg-ink-50/50 p-4">
                <legend className="px-1 text-sm font-bold text-brand-700">{d.title}</legend>
                <ImagePicker name={`act_${key}_image`} current={a.image} original={d.image} />
                <Field label="Título" name={`act_${key}_title`} value={a.title} placeholder={d.title} max={LIMITS.title} />
                <Field label="Descrição" name={`act_${key}_description`} value={a.description} placeholder={d.description} max={LIMITS.text} long />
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

      <Section title="Quem somos">
        <Field label="Título" name="whyTitle" value={content.whyTitle} placeholder={D.whyTitle} max={LIMITS.title} />
        <Field label="Texto" name="whyText" value={content.whyText} placeholder={D.whyText} max={LIMITS.text} long />
        <Field label="Texto do botão" name="aboutCta" value={content.aboutCta} placeholder={D.aboutCta} max={LIMITS.short} />
      </Section>

      <Section title="Testemunhos de clientes" hint="O bloco só aparece no site quando houver pelo menos um testemunho. Use frases reais, com autorização do cliente.">
        <Field label="Título" name="testimonialsTitle" value={content.testimonialsTitle} placeholder={D.testimonialsTitle} max={LIMITS.title} />
        <RepeatableList
          name="testimonial"
          items={content.testimonials.map((t) => ({ a: t.role ? `${t.name} — ${t.role}` : t.name, b: t.quote }))}
          itemLabel="Testemunho"
          aPlaceholder="Nome — cargo e empresa (ex.: João Silva — Diretor, Construtora X)"
          bPlaceholder="O que o cliente disse"
          aMax={LIMITS.title * 2}
          bMax={LIMITS.quote}
          max={MAX_TESTIMONIALS}
          addLabel="Adicionar testemunho"
        />
      </Section>

      <Section title="Notícias" hint="Os artigos editam-se em Blog. Aqui fica o título do bloco.">
        <Field label="Título" name="newsTitle" value={content.newsTitle} placeholder={D.newsTitle} max={LIMITS.title} />
      </Section>

      <div className="sticky bottom-0 -mx-1 flex items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white/95 p-4 shadow-lg backdrop-blur">
        <p className="text-xs text-ink-500">Um campo deixado vazio volta ao texto original (os testemunhos ficam como os deixar).</p>
        <SubmitButton>Guardar textos</SubmitButton>
      </div>
    </form>
  );
}
