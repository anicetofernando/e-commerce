import { MapPin } from "lucide-react";
import { Rich } from "@/components/admin/guide/rich";
import type { GuideChapter } from "@/lib/admin-guide";

/** Number, title and place in the menu of a chapter, the same on the screen and on paper. */
export function GuideChapterHead({ chapter, number, action }: { chapter: GuideChapter; number: number; action?: React.ReactNode }) {
  return (
    <header className="border-b-2 border-ink-900 pb-4 print:pb-3">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <h2 className="flex min-w-0 items-baseline gap-3 text-2xl leading-tight font-bold text-ink-900 sm:text-[1.75rem] print:text-2xl">
          <span className="text-brand-600 tabular-nums">{number}</span>
          {chapter.title}
        </h2>
        {action}
      </div>
      <p className="mt-2 max-w-[70ch] leading-relaxed text-ink-700 print:text-sm"><Rich text={chapter.intro} /></p>
      <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-600">
        <MapPin size={16} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
        <span>No menu: <strong className="font-semibold text-ink-900">{chapter.menu}</strong></span>
      </p>
    </header>
  );
}
