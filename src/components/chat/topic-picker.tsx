import { Label, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import type { getTopicOptions } from "@/lib/chat-topics";
import { getT } from "@/lib/i18n/server";

/** Chooses what a new conversation is about, then opens it. */
export async function TopicPicker({ action, groups, label }: { action: string; groups: Awaited<ReturnType<typeof getTopicOptions>>; label: string }) {
  const tr = await getT();
  return (
    <form action={action} className="rounded-xl border border-ink-100 bg-white p-4 sm:p-5">
      <Label htmlFor="assunto">{label}</Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Select id="assunto" name="assunto" required defaultValue="" className="min-w-0 sm:flex-1">
          <option value="" disabled>{tr("Escolha a peça, o serviço, a cotação ou a encomenda")}</option>
          {groups.map((g) => (
            <optgroup key={g.label} label={tr(g.label)}>
              {g.options.map((o) => (
                <option key={o.value} value={o.value}>{tr(o.label)}</option>
              ))}
            </optgroup>
          ))}
        </Select>
        <Button type="submit" className="shrink-0">{tr("Escrever")}</Button>
      </div>
    </form>
  );
}
