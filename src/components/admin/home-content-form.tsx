"use client";

import { useActionState } from "react";
import { keepValues } from "@/lib/keep-values";
import { FormAlert } from "@/components/ui/field";
import { ContentField as Field, ContentSection as Section, ImagePicker } from "@/components/admin/content-fields";
import { RepeatableList } from "@/components/admin/repeatable-list";
import { SectionOrder } from "@/components/admin/section-order";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveHomeContent } from "@/actions/admin-home";
import { ACTIVITY_KEYS, DEFAULT_HOME_CONTENT, LIMITS, MAX_TESTIMONIALS, type HomeContent } from "@/lib/home-content";

/** Admin form for every text of the home page blocks. Empty fields go back to the original text. */
export function HomeContentForm({ content }: { content: HomeContent }) {
  const [state, formAction] = useActionState(saveHomeContent, undefined);
  const D = DEFAULT_HOME_CONTENT;

  return (
    <form action={formAction} onReset={keepValues} className="max-w-4xl space-y-6">
      <FormAlert message={state?.message} tone={state?.ok ? "success" : "error"} />

      <Section title="Ordem das secções" hint="Use as setas para mover cada secção para cima ou para baixo e guarde. O topo (hero) fica sempre em primeiro.">
        <SectionOrder order={content.sectionOrder} />
      </Section>

      <Section title="Topo da página (hero)" hint="Os slides do hero editam-se em Hero (Início). Aqui ficam as 3 garantias por baixo dos botões.">
        <div className="grid gap-4 sm:grid-cols-3">
          {D.heroBadges.map((d, i) => (
            <Field key={i} label={`Garantia ${i + 1}`} name={`heroBadge_${i}`} value={content.heroBadges[i]} placeholder={d} max={LIMITS.short} />
          ))}
        </div>
      </Section>

      <Section title="Menu Serviços" hint="Os 4 blocos com foto do menu. As faixas de Aluguer e Reparação editam-se em Páginas → Serviços.">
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

      <div className="sticky bottom-0 -mx-1 flex items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white/95 p-4 shadow-lg backdrop-blur">
        <p className="text-xs text-ink-500">Um campo deixado vazio volta ao texto original (os testemunhos ficam como os deixar).</p>
        <SubmitButton>Guardar</SubmitButton>
      </div>
    </form>
  );
}
