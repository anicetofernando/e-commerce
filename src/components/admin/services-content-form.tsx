"use client";

import { useActionState } from "react";
import { keepValues } from "@/lib/keep-values";
import { saveServicesContent } from "@/actions/admin-services";
import { ContentField as Field, ContentSection as Section } from "@/components/admin/content-fields";
import { ItemListEditor, type ItemField } from "@/components/admin/item-list-editor";
import { FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ICON_LABELS } from "@/lib/content-icons";
import { DEFAULT_SERVICES_CONTENT as D, SERVICE_LIMITS as L, type ServicesContent } from "@/lib/services-content";

const name: ItemField = { key: "name", label: "Nome", kind: "text", max: L.short };
const capacity: ItemField = { key: "capacity", label: "Capacidade", kind: "text", max: L.short, placeholder: "Ex.: 3 toneladas" };
const description: ItemField = { key: "description", label: "Descrição", kind: "long", max: L.text };
const specs: ItemField = { key: "specs", label: `Pontos da lista (um por linha, até ${L.lines})`, kind: "lines" };
const image: ItemField = { key: "image", label: "Foto (JPG, PNG ou WebP)", kind: "image" };

/** Admin form for everything listed in the service pages. */
export function ServicesContentForm({ content: c }: { content: ServicesContent }) {
  const [state, formAction] = useActionState(saveServicesContent, undefined);
  const kinds = [...new Set([...c.machines, ...D.machines].map((m) => m.kind))];

  return (
    <form action={formAction} onReset={keepValues} className="max-w-4xl space-y-6">
      <FormAlert message={state?.message} tone={state?.ok ? "success" : "error"} />

      <Section title="Aluguer: máquinas" hint="Cada máquina é um cartão na página. O cliente carrega no cartão e o pedido abre com a máquina escolhida. O tipo serve de filtro.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Título" name="machinesTitle" value={c.machinesTitle} placeholder={D.machinesTitle} max={L.short} />
          <Field label="Texto" name="machinesIntro" value={c.machinesIntro} placeholder={D.machinesIntro} max={L.text} />
        </div>
        <ItemListEditor name="machines" items={c.machines} max={L.items} itemLabel="Máquina" addLabel="Adicionar máquina" fields={[name, { key: "kind", label: "Tipo", kind: "text", max: L.short, suggestions: kinds, placeholder: "Ex.: Empilhadores" }, capacity, description, specs, image]} />
      </Section>

      <Section title="Transporte: equipamento" hint="Os veículos usados para transportar e o peso que suportam.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Título" name="transportTitle" value={c.transportTitle} placeholder={D.transportTitle} max={L.short} />
          <Field label="Texto" name="transportIntro" value={c.transportIntro} placeholder={D.transportIntro} max={L.text} />
        </div>
        <ItemListEditor name="transport" items={c.transport} max={L.items} itemLabel="Veículo" addLabel="Adicionar veículo" fields={[name, { ...capacity, label: "Peso que suporta", placeholder: "Ex.: Até 30 toneladas" }, description, { ...specs, label: `O que transporta (um por linha, até ${L.lines})` }, image]} />
      </Section>

      <Section title="Manutenção: serviços da oficina" hint="Mecânico, serralheiro, pintor e outros serviços que prestam.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Título" name="tradesTitle" value={c.tradesTitle} placeholder={D.tradesTitle} max={L.short} />
          <Field label="Texto" name="tradesIntro" value={c.tradesIntro} placeholder={D.tradesIntro} max={L.text} />
        </div>
        <ItemListEditor name="trades" items={c.trades} max={L.items} itemLabel="Serviço" addLabel="Adicionar serviço" fields={[name, { key: "icon", label: "Ícone", kind: "select", options: Object.entries(ICON_LABELS).map(([value, label]) => ({ value, label })) }, description, specs]} />
      </Section>

      <Section title="Venda de peças" hint="Aparece na página Serviços. O botão abre a loja, com os filtros e os produtos.">
        <Field label="Título" name="partsTitle" value={c.partsTitle} placeholder={D.partsTitle} max={L.short} />
        <Field label="Descrição" name="partsDescription" value={c.partsDescription} placeholder={D.partsDescription} max={L.text} long />
        {/* No page shows these any more; sent as they are so that nothing saved is lost. */}
        <input type="hidden" name="partsBanner" value={c.partsBanner} />
        <input type="hidden" name="photosTitle" value={c.photosTitle} />
        <input type="hidden" name="photosIntro" value={c.photosIntro} />
        <input type="hidden" name="photos" value={JSON.stringify(c.photos)} />
      </Section>

      <div className="sticky bottom-0 flex items-center justify-between gap-4 rounded-xl border border-ink-100 bg-white/95 p-4 shadow-lg backdrop-blur">
        <p className="text-xs text-ink-500">As alterações aparecem no site depois de guardar.</p>
        <SubmitButton>Guardar serviços</SubmitButton>
      </div>
    </form>
  );
}
