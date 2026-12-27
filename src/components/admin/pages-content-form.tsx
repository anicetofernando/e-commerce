"use client";

import { useActionState } from "react";
import Image from "next/image";
import { Textarea, Label, FormAlert } from "@/components/ui/field";
import { RepeatableList } from "@/components/admin/repeatable-list";
import { SubmitButton } from "@/components/ui/submit-button";
import { ContentField as Field, ContentSection as Section } from "@/components/admin/content-fields";
import { savePagesContent } from "@/actions/admin-pages";
import {
  DEFAULT_PAGES_CONTENT,
  MAX_FAQ,
  MAX_LEGAL_SECTIONS,
  PAGE_LIMITS,
  SERVICE_KEYS,
  type LegalPage,
  type PagesContent,
} from "@/lib/pages-content";

/** Admin form for the texts of the site pages (Sobre Nós, Serviços, FAQ, Contacto, legal pages, footer). */
export function PagesContentForm({ content }: { content: PagesContent }) {
  const [state, formAction] = useActionState(savePagesContent, undefined);
  const D = DEFAULT_PAGES_CONTENT;
  const L = PAGE_LIMITS;

  return (
    <form action={formAction} className="max-w-4xl space-y-6">
      <FormAlert message={state?.message} tone={state?.ok ? "success" : "error"} />

      <Section title="Sobre Nós" hint="Os números da empresa nesta página editam-se em Definições → Números da empresa.">
        <Field label="Título da página" name="about_title" value={content.about.title} placeholder={D.about.title} max={L.title} />
        <Field label="Título da história" name="about_storyTitle" value={content.about.storyTitle} placeholder={D.about.storyTitle} max={L.short} />
        <div>
          <Label>A nossa história</Label>
          <Textarea name="about_story" defaultValue={content.about.story.join("\n\n")} placeholder={D.about.story.join("\n\n")} className="min-h-48" />
          <p className="mt-1 text-xs text-ink-400">Deixe uma linha em branco entre parágrafos.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Texto do botão" name="about_button" value={content.about.button} placeholder={D.about.button} max={L.short} />
          <Field label="Título dos valores" name="about_valuesTitle" value={content.about.valuesTitle} placeholder={D.about.valuesTitle} max={L.short} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {D.about.values.map((d, i) => (
            <fieldset key={i} className="space-y-2 rounded-lg border border-ink-100 bg-ink-50/50 p-4">
              <legend className="px-1 text-sm font-bold text-ink-700">Valor {i + 1}</legend>
              <Field label="Título" name={`about_value_${i}_title`} value={content.about.values[i].title} placeholder={d.title} max={L.title} />
              <Field label="Texto" name={`about_value_${i}_text`} value={content.about.values[i].text} placeholder={d.text} max={L.text} long />
            </fieldset>
          ))}
        </div>
      </Section>

      <Section title="Serviços">
        <Field label="Título da página" name="services_title" value={content.services.title} placeholder={D.services.title} max={L.title} />
        <Field label="Texto de abertura" name="services_intro" value={content.services.intro} placeholder={D.services.intro} max={L.text} long />
        <div className="space-y-4">
          {SERVICE_KEYS.map((key) => {
            const s = content.services.items[key];
            const d = D.services.items[key];
            return (
              <fieldset key={key} className="space-y-3 rounded-lg border border-ink-100 bg-ink-50/50 p-4">
                <legend className="px-1 text-sm font-bold text-brand-700">{d.title}</legend>
                <div className="flex items-center gap-3">
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-ink-100">
                    <Image src={s.image} alt="" fill sizes="96px" className="object-contain" />
                  </div>
                  <div className="min-w-0 flex-1 text-xs">
                    <input type="hidden" name={`svc_${key}_imageCurrent`} value={s.image} />
                    <Label>Trocar imagem (JPG, PNG ou WebP, até 3 MB)</Label>
                    <input name={`svc_${key}_image`} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-xs" />
                    {s.image !== d.image && (
                      <label className="mt-1 flex items-center gap-1.5 text-ink-500">
                        <input type="checkbox" name={`svc_${key}_imageDefault`} /> Repor a imagem original
                      </label>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-ink-900">
                    <Image src={s.banner} alt="" fill sizes="96px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 text-xs">
                    <input type="hidden" name={`svc_${key}_bannerCurrent`} value={s.banner} />
                    <Label>Foto da faixa e do topo da página (larga, até 3 MB; troque uma foto de cada vez)</Label>
                    <input name={`svc_${key}_banner`} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-xs" />
                    {s.banner !== d.banner && (
                      <label className="mt-1 flex items-center gap-1.5 text-ink-500">
                        <input type="checkbox" name={`svc_${key}_bannerDefault`} /> Repor a foto original
                      </label>
                    )}
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
                  <Field label="Título" name={`svc_${key}_title`} value={s.title} placeholder={d.title} max={L.title} />
                  <Field label="Texto do botão" name={`svc_${key}_button`} value={s.button} placeholder={d.button} max={L.short} />
                </div>
                <Field label="Descrição" name={`svc_${key}_description`} value={s.description} placeholder={d.description} max={L.text} long />
                <div>
                  <Label>Lista na página do serviço (uma linha por item)</Label>
                  <Textarea name={`svc_${key}_details`} defaultValue={s.details.join("\n")} placeholder={d.details.join("\n")} />
                </div>
                <Field label="Descrição da imagem (para quem não vê a imagem e para o Google)" name={`svc_${key}_imageAlt`} value={s.imageAlt} placeholder={d.imageAlt} max={L.title} />
              </fieldset>
            );
          })}
        </div>
      </Section>

      <Section title="Perguntas Frequentes" hint="Pode acrescentar, apagar e mudar a ordem das perguntas.">
        <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
          <Field label="Título da página" name="faq_title" value={content.faq.title} placeholder={D.faq.title} max={L.short} />
          <Field label="Texto de abertura" name="faq_intro" value={content.faq.intro} placeholder={D.faq.intro} max={L.text} />
        </div>

        <RepeatableList
          name="faq"
          items={content.faq.items.map((f) => ({ a: f.question, b: f.answer }))}
          itemLabel="Pergunta"
          aPlaceholder="Pergunta"
          bPlaceholder="Resposta"
          aMax={L.title}
          bMax={L.answer}
          max={MAX_FAQ}
          addLabel="Adicionar pergunta"
        />
      </Section>

      <Section title="Contacto" hint="Telefones, email, morada e horário vêm de Definições.">
        <Field label="Título da página" name="contact_title" value={content.contact.title} placeholder={D.contact.title} max={L.title} />
        <Field label="Texto de abertura" name="contact_intro" value={content.contact.intro} placeholder={D.contact.intro} max={L.text} long />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Título do formulário" name="contact_formTitle" value={content.contact.formTitle} placeholder={D.contact.formTitle} max={L.short} />
          <Field label="Título dos contactos" name="contact_infoTitle" value={content.contact.infoTitle} placeholder={D.contact.infoTitle} max={L.short} />
          <Field label="Título do WhatsApp" name="contact_whatsappTitle" value={content.contact.whatsappTitle} placeholder={D.contact.whatsappTitle} max={L.short} />
          <Field label="Texto do WhatsApp" name="contact_whatsappText" value={content.contact.whatsappText} placeholder={D.contact.whatsappText} max={L.title} />
        </div>
      </Section>

      <LegalSection title="Termos e Condições" prefix="terms" page={content.terms} defaults={D.terms} />
      <LegalSection title="Política de Privacidade" prefix="privacy" page={content.privacy} defaults={D.privacy} />

      <Section title="Rodapé" hint="O texto sobre a empresa e as redes sociais editam-se em Definições.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Coluna 1" name="footer_institutionalTitle" value={content.footer.institutionalTitle} placeholder={D.footer.institutionalTitle} max={L.short} />
          <Field label="Coluna 2" name="footer_categoriesTitle" value={content.footer.categoriesTitle} placeholder={D.footer.categoriesTitle} max={L.short} />
          <Field label="Coluna 3" name="footer_contactsTitle" value={content.footer.contactsTitle} placeholder={D.footer.contactsTitle} max={L.short} />
        </div>
        <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
          <Field label="Título da newsletter" name="footer_newsletterTitle" value={content.footer.newsletterTitle} placeholder={D.footer.newsletterTitle} max={L.short} />
          <Field label="Texto da newsletter" name="footer_newsletterText" value={content.footer.newsletterText} placeholder={D.footer.newsletterText} max={L.title} />
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-1 flex items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white/95 p-4 shadow-lg backdrop-blur">
        <p className="text-xs text-ink-500">Um campo deixado vazio volta ao texto original (exceto as perguntas e as secções dos termos, que ficam como as deixar).</p>
        <SubmitButton>Guardar páginas</SubmitButton>
      </div>
    </form>
  );
}

function LegalSection({ title, prefix, page, defaults }: { title: string; prefix: string; page: LegalPage; defaults: LegalPage }) {
  const L = PAGE_LIMITS;
  return (
    <Section
      title={title}
      hint="As secções são numeradas automaticamente. Nos textos, escreva {email} para o email da empresa e {empresa} para o nome. Linha em branco entre parágrafos."
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
        <Field label="Título da página" name={`${prefix}_title`} value={page.title} placeholder={defaults.title} max={L.short} />
        <Field label="Última atualização" name={`${prefix}_updated`} value={page.updated} placeholder={defaults.updated} max={L.short} />
      </div>
      <RepeatableList
        name={`${prefix}_section`}
        items={page.sections.map((s) => ({ a: s.title, b: s.text }))}
        itemLabel="Secção"
        aPlaceholder="Título da secção"
        bPlaceholder="Texto da secção"
        aMax={L.title}
        bMax={L.legal}
        max={MAX_LEGAL_SECTIONS}
        addLabel="Adicionar secção"
        bTall
      />
    </Section>
  );
}
