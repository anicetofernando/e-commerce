import { Fragment } from "react";
import type { GuideChapter } from "@/lib/admin-guide";
import { cn } from "@/lib/utils";

/** Text with **bold** parts. */
function Rich({ text }: { text: string }) {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-semibold text-ink-900">{part}</strong> : <Fragment key={i}>{part}</Fragment>));
}

/** One chapter of the guide, the same on the screen and on paper. */
export function GuideChapterBody({ chapter, number }: { chapter: GuideChapter; number: number }) {
  return (
    <>
      <h3 className="text-xl font-bold text-ink-900">{number}. {chapter.title}</h3>
      <p className="mt-1 text-sm font-semibold text-brand-700">{chapter.menu}</p>
      <p className="mt-2 leading-relaxed text-ink-700">{chapter.intro}</p>
      {chapter.image && (
        // eslint-disable-next-line @next/next/no-img-element -- printed too, where lazy images would be missing
        <img src={`/guia/${chapter.image}.jpg`} alt={`Ecrã: ${chapter.menu}`} width={1280} height={760} className="mt-4 h-auto w-full rounded-lg border border-ink-200" />
      )}
      <div className={cn("mt-5 grid gap-6", chapter.tasks.length > 1 && "md:grid-cols-2 print:grid-cols-2")}>
        {chapter.tasks.map((t) => (
          <div key={t.title} className="break-inside-avoid">
            <h4 className="font-bold text-ink-900">{t.title}</h4>
            <ol className="mt-3 space-y-2.5">
              {t.steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-[15px] leading-relaxed text-ink-700 print:text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
                  <span><Rich text={s} /></span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      {chapter.note && (
        <p className="mt-5 break-inside-avoid rounded-md bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
          <strong>Atenção:</strong> <Rich text={chapter.note} />
        </p>
      )}
    </>
  );
}
