"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Input, Textarea, Label, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ContentField as Field, ContentSection as Section } from "@/components/admin/content-fields";
import { savePagesContent } from "@/actions/admin-pages";
import { DEFAULT_PAGES_CONTENT, MAX_FAQ, PAGE_LIMITS, SERVICE_KEYS, type FaqItem, type PagesContent } from "@/lib/pages-content";

type Row = FaqItem & { id: number };

/** Admin form for the Sobre Nós, Serviços and FAQ texts. */
export function PagesContentForm({ content }: { content: PagesContent }) {
  const [state, formAction] = useActionState(savePagesContent, undefined);
  const [rows, setRows] = useState<Row[]>(() => content.faq.items.map((f, i) => ({ ...f, id: i })));
  const [nextId, setNextId] = useState(content.faq.items.length);
  const D = DEFAULT_PAGES_CONTENT;
  const L = PAGE_LIMITS;

  const update = (id: number, patch: Partial<FaqItem>) => setRows((r) => r.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  const move = (index: number, by: number) =>
    setRows((r) => {
      const to = index + by;
      if (to < 0 || to >= r.length) return r;
      const copy = [...r];
      [copy[index], copy[to]] = [copy[to], copy[index]];
      return copy;
    });

  return (
    <form action={formAction} className="max-w-4xl space-y-6">
      <FormAlert message={state?.message} tone={state?.ok ? "success" : "error"} />

      <Section title="Sobre Nós" hint="Os números da empresa nesta página editam-se em Definições → Números da empresa.">
        <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
          <Field label="Etiqueta" name="about_eyebrow" value={content.about.eyebrow} placeholder={D.about.eyebrow} max={L.short} />
          <Field label="Título da página" name="about_title" value={content.about.title} placeholder={D.about.title} max={L.title} />
        </div>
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
        <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
          <Field label="Etiqueta" name="services_eyebrow" value={content.services.eyebrow} placeholder={D.services.eyebrow} max={L.short} />
          <Field label="Título da página" name="services_title" value={content.services.title} placeholder={D.services.title} max={L.title} />
        </div>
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
                <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
                  <Field label="Título" name={`svc_${key}_title`} value={s.title} placeholder={d.title} max={L.title} />
                  <Field label="Texto do botão" name={`svc_${key}_button`} value={s.button} placeholder={d.button} max={L.short} />
                </div>
                <Field label="Descrição" name={`svc_${key}_description`} value={s.description} placeholder={d.description} max={L.text} long />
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

        <div className="space-y-3">
          {rows.map((row, i) => (
            <div key={row.id} className="rounded-lg border border-ink-100 bg-ink-50/50 p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-ink-700">Pergunta {i + 1}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1.5 text-ink-500 hover:bg-white disabled:opacity-30" aria-label="Subir">
                    <ArrowUp size={15} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="rounded p-1.5 text-ink-500 hover:bg-white disabled:opacity-30" aria-label="Descer">
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRows((r) => r.filter((x) => x.id !== row.id))}
                    className="flex items-center gap-1 rounded px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={14} /> Apagar
                  </button>
                </div>
              </div>
              <Input name="faq_question" value={row.question} onChange={(e) => update(row.id, { question: e.target.value })} maxLength={L.title} placeholder="Pergunta" />
              <Textarea
                name="faq_answer"
                value={row.answer}
                onChange={(e) => update(row.id, { answer: e.target.value })}
                maxLength={L.answer}
                placeholder="Resposta"
                className="mt-2 min-h-24"
              />
            </div>
          ))}
        </div>
        {rows.length < MAX_FAQ && (
          <button
            type="button"
            onClick={() => {
              setRows((r) => [...r, { id: nextId, question: "", answer: "" }]);
              setNextId((n) => n + 1);
            }}
            className="flex items-center gap-2 rounded-md border border-dashed border-ink-300 px-4 py-2.5 text-sm font-semibold text-ink-700 hover:border-brand-400 hover:text-brand-700"
          >
            <Plus size={16} /> Adicionar pergunta
          </button>
        )}
      </Section>

      <div className="sticky bottom-0 -mx-1 flex items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white/95 p-4 shadow-lg backdrop-blur">
        <p className="text-xs text-ink-500">Um campo deixado vazio volta ao texto original (exceto as perguntas, que ficam como as deixar).</p>
        <SubmitButton>Guardar páginas</SubmitButton>
      </div>
    </form>
  );
}
