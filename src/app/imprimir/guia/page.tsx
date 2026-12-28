import type { Metadata } from "next";
import Image from "next/image";
import { GuideChapterHead } from "@/components/admin/guide/chapter-head";
import { GuideRemark } from "@/components/admin/guide/guide-remark";
import { GuideSteps } from "@/components/admin/guide/steps";
import { requireAdmin } from "@/lib/auth";
import { firstSteps, GUIDE, guideChapters, guideImage } from "@/lib/admin-guide";
import sizes from "@/lib/admin-guide-pictures.json";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Guia do Painel", robots: { index: false } };

/** The guide on paper; guia/LEIA-ME.md says how its PDF is made from here. */
export default async function PrintGuidePage() {
  await requireAdmin();
  return (
    <article className="mx-auto max-w-[190mm] bg-white text-ink-900 print:max-w-none">
      <header className="flex min-h-[245mm] flex-col justify-between border-t-8 border-brand-600 pt-12">
        <Image src="/images/logo/logos.png" alt="Albimaq" width={240} height={96} className="h-auto w-[240px]" priority />
        <div>
          <h1 className="text-6xl leading-tight font-bold">Guia<br />do Painel</h1>
          <p className="mt-5 max-w-[46ch] text-xl leading-relaxed text-ink-600">Como gerir o site da Albimaq, do primeiro ao último passo.</p>
          <p className="mt-10 flex max-w-[56ch] items-start gap-3 text-base leading-relaxed text-ink-700">
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">1</span>
            <span>Os números nas imagens mostram onde carregar e por que ordem. Siga-os do 1 até ao último.</span>
          </p>
        </div>
        <p className="border-t border-ink-200 pt-4 text-sm text-ink-600">Para os administradores do site.</p>
      </header>

      <section className="break-before-page">
        <h2 className="border-b-2 border-ink-900 pb-3 text-3xl font-bold">Índice</h2>
        <div className="mt-5 columns-2 gap-12">
          {GUIDE.map((p) => (
            <div key={p.part} className="mb-5">
              <h3 className="break-after-avoid text-base font-bold text-brand-700">{p.part}</h3>
              {guideChapters.filter((c) => c.part === p.part).map((c) => (
                <div key={c.id} className="mt-1.5 break-inside-avoid text-sm">
                  <a href={`#${c.id}`} className="font-semibold text-ink-900">{c.number}. {c.title}</a>
                  <ul className="mt-0.5 text-xs leading-snug text-ink-600">
                    {c.tasks.map((t) => <li key={t.id} className="pl-5">{t.title}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {guideChapters.map((c) => (
        <section key={c.id} id={c.id} className="break-before-page">
          <GuideChapterHead chapter={c} number={c.number} />
          {c.tasks.map((t) => {
            const first = firstSteps(t);
            return (
              <div key={t.id} className="mt-6">
                {t.screens.map((steps, i) => {
                  const name = guideImage(c.id, t.id, i);
                  const [width, height] = (sizes as Record<string, number[]>)[name];
                  return (
                    <div key={name} className="mb-4 break-inside-avoid">
                      {i === 0 && <h3 className="mb-2.5 text-lg font-bold">{t.title}</h3>}
                      {/* eslint-disable-next-line @next/next/no-img-element -- printed, where lazy images would be missing */}
                      <img src={`/guia/${name}.jpg`} alt="" width={width} height={height} className="mb-3 h-auto max-h-[98mm] w-auto max-w-[86%] rounded-md border border-ink-200" />
                      <GuideSteps steps={steps} first={first[i]} />
                      {t.done && i === t.screens.length - 1 && <div className="mt-3"><GuideRemark kind="done" text={t.done} /></div>}
                      {c.note && t === c.tasks.at(-1) && i === t.screens.length - 1 && <div className="mt-3"><GuideRemark kind="care" text={c.note} /></div>}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </section>
      ))}
    </article>
  );
}
