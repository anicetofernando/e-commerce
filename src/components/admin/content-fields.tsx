import Image from "next/image";
import type { ReactNode } from "react";
import { Input, Textarea, Label } from "@/components/ui/field";

/** Building blocks of the admin text forms (Página Inicial, Páginas). */
export function ContentSection({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-ink-100 bg-white p-6">
      <h2 className="text-base font-bold text-ink-900">{title}</h2>
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export function ContentField({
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

/** Current picture, a file field to replace it and, once changed, a box to go back to the original. */
export function ImagePicker({
  name,
  current,
  original,
  label = "Trocar imagem",
}: {
  name: string;
  current: string;
  original: string;
  label?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md border border-ink-100 bg-white">
        <Image src={current} alt="" fill sizes="96px" className="object-cover" />
      </div>
      <div className="min-w-0 flex-1 text-xs">
        <input type="hidden" name={`${name}Current`} value={current} />
        <Label>{label} (JPG, PNG ou WebP, até 3 MB)</Label>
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
