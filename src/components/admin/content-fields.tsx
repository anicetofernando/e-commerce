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

