import { Rich } from "@/components/admin/guide/rich";

/** Numbered steps; the numbers are the ones drawn on the picture. */
export function GuideSteps({ steps, first }: { steps: string[]; first: number }) {
  return (
    <ol start={first} className="space-y-3 print:space-y-1.5">
      {steps.map((s, i) => (
        <li key={s} className="flex gap-3 text-base leading-relaxed text-ink-700 print:text-[13px] print:leading-snug">
          <span className="mt-px flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white print:h-5 print:w-5 print:text-[11px]">{first + i}</span>
          <span className="min-w-0 pt-0.5 print:pt-0"><Rich text={s} /></span>
        </li>
      ))}
    </ol>
  );
}
